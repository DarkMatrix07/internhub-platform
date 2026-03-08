package com.internhub.auth;

import com.internhub.common.ApiException;
import com.internhub.common.IdUtil;
import com.internhub.domain.OtpVerificationEntity;
import com.internhub.domain.RefreshTokenEntity;
import com.internhub.domain.UserEntity;
import com.internhub.domain.enums.OtpPurpose;
import com.internhub.domain.enums.Role;
import com.internhub.repository.OtpVerificationRepository;
import com.internhub.repository.RefreshTokenRepository;
import com.internhub.repository.UserRepository;
import com.internhub.security.JwtService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.Random;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpVerificationRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Value("${app.otp.expiry-minutes}")
    private long otpExpiryMinutes;

    @Value("${app.otp.max-attempts}")
    private int otpMaxAttempts;

    @Value("${app.otp.dev-expose-code:true}")
    private boolean devExposeOtp;

    @Value("${app.jwt.refresh-token-days:7}")
    private long refreshTokenDays;

    public AuthService(
        UserRepository userRepository,
        OtpVerificationRepository otpVerificationRepository,
        RefreshTokenRepository refreshTokenRepository,
        PasswordEncoder passwordEncoder,
        JavaMailSender mailSender,
        AuthenticationManager authenticationManager,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.otpVerificationRepository = otpVerificationRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public RequestOtpResponse requestOtp(RegisterOtpRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered.");
        }

        String otp = generateOtp();

        OtpVerificationEntity entity = OtpVerificationEntity.builder()
            .email(request.email().toLowerCase())
            .otpHash(passwordEncoder.encode(otp))
            .purpose(OtpPurpose.REGISTER)
            .pendingName(request.name())
            .pendingPasswordHash(passwordEncoder.encode(request.password()))
            .pendingRole(request.role())
            .attemptCount(0)
            .maxAttempts(otpMaxAttempts)
            .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
            .build();

        otpVerificationRepository.save(entity);
        sendOtpEmail(request.email(), otp);

        return new RequestOtpResponse(true, "OTP sent to email.", devExposeOtp ? otp : null);
    }

    @Transactional
    public AuthResponse verifyOtpAndRegister(VerifyOtpRequest request) {
        OtpVerificationEntity otpRow = otpVerificationRepository
            .findTopByEmailIgnoreCaseAndPurposeOrderByCreatedAtDesc(request.email().toLowerCase(), OtpPurpose.REGISTER)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "OTP request not found."));

        if (otpRow.getConsumedAt() != null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP already used.");
        }

        if (otpRow.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP expired.");
        }

        if (otpRow.getAttemptCount() >= otpRow.getMaxAttempts()) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "OTP attempts exceeded.");
        }

        boolean matches = passwordEncoder.matches(request.otp(), otpRow.getOtpHash());
        if (!matches) {
            otpRow.setAttemptCount(otpRow.getAttemptCount() + 1);
            otpVerificationRepository.save(otpRow);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid OTP.");
        }

        if (userRepository.existsByEmailIgnoreCase(otpRow.getEmail())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered.");
        }

        UserEntity user = UserEntity.builder()
            .id(IdUtil.newId())
            .name(otpRow.getPendingName())
            .email(otpRow.getEmail())
            .passwordHash(otpRow.getPendingPasswordHash())
            .role(Role.valueOf(otpRow.getPendingRole()))
            .isVerified(true)
            .build();

        userRepository.save(user);
        otpRow.setConsumedAt(LocalDateTime.now());
        otpVerificationRepository.save(otpRow);

        return authResponseFor(user);
    }

    public AuthResponse login(LoginRequest request) {
        var user = userRepository.findByEmailIgnoreCase(request.email())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials."));

        if (!user.isVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Account is not verified.");
        }

        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
            );
        } catch (BadCredentialsException ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials.");
        }

        return authResponseFor(user);
    }

    public UserDto me(String userId) {
        UserEntity user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid user."));
        return toUserDto(user);
    }

    @Transactional
    public AuthResponse refresh(String refreshToken) {
        RefreshTokenEntity row = refreshTokenRepository.findByTokenHash(hashToken(refreshToken))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token."));

        if (row.getRevokedAt() != null || row.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token expired or revoked.");
        }

        UserEntity user = userRepository.findById(row.getUserId())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid user."));

        row.setRevokedAt(LocalDateTime.now());
        refreshTokenRepository.save(row);

        return authResponseFor(user);
    }

    @Transactional
    public MessageResponse logout(String refreshToken) {
        refreshTokenRepository.findByTokenHash(hashToken(refreshToken)).ifPresent(row -> {
            if (row.getRevokedAt() == null) {
                row.setRevokedAt(LocalDateTime.now());
                refreshTokenRepository.save(row);
            }
        });
        return new MessageResponse(true, "Logged out.");
    }

    private AuthResponse authResponseFor(UserEntity user) {
        String accessToken = jwtService.generateAccessToken(user.getId(), user.getEmail(), user.getRole().name());
        String refreshToken = UUID.randomUUID() + "." + UUID.randomUUID();
        RefreshTokenEntity refreshTokenEntity = RefreshTokenEntity.builder()
            .userId(user.getId())
            .tokenHash(hashToken(refreshToken))
            .expiresAt(LocalDateTime.now().plusDays(refreshTokenDays))
            .build();
        refreshTokenRepository.save(refreshTokenEntity);

        return new AuthResponse(accessToken, refreshToken, toUserDto(user));
    }

    private UserDto toUserDto(UserEntity user) {
        return new UserDto(user.getId(), user.getName(), user.getEmail(), user.getRole().name());
    }

    private String generateOtp() {
        int code = 100000 + new Random().nextInt(900000);
        return String.valueOf(code);
    }

    private void sendOtpEmail(String toEmail, String otp) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("InternHub Registration OTP");
            message.setText("Your OTP is: " + otp + "\nThis OTP expires in " + otpExpiryMinutes + " minutes.");
            mailSender.send(message);
        } catch (Exception ex) {
            if (!devExposeOtp) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Failed to send OTP email.");
            }
        }
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Token hashing failed.");
        }
    }
}
