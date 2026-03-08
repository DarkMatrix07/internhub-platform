package com.internhub.auth;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
public class AuthCookieService {

    @Value("${app.auth.access-cookie-name:internhub_access_token}")
    private String accessCookieName;

    @Value("${app.auth.refresh-cookie-name:internhub_refresh_token}")
    private String refreshCookieName;

    @Value("${app.auth.cookie-secure:false}")
    private boolean cookieSecure;

    @Value("${app.auth.cookie-same-site:Lax}")
    private String cookieSameSite;

    @Value("${app.auth.cookie-path:/}")
    private String cookiePath;

    @Value("${app.jwt.refresh-token-days:7}")
    private long refreshTokenDays;

    public void writeAuthCookies(HttpServletResponse response, AuthResponse authResponse) {
        response.addHeader(
            HttpHeaders.SET_COOKIE,
            buildCookie(accessCookieName, authResponse.accessToken(), true, -1).toString()
        );
        response.addHeader(
            HttpHeaders.SET_COOKIE,
            buildCookie(refreshCookieName, authResponse.refreshToken(), true, (int) (refreshTokenDays * 24 * 60 * 60)).toString()
        );
    }

    public void clearAuthCookies(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, buildCookie(accessCookieName, "", true, 0).toString());
        response.addHeader(HttpHeaders.SET_COOKIE, buildCookie(refreshCookieName, "", true, 0).toString());
    }

    public String getAccessToken(HttpServletRequest request) {
        return getCookieValue(request, accessCookieName);
    }

    public String getRefreshToken(HttpServletRequest request) {
        return getCookieValue(request, refreshCookieName);
    }

    private String getCookieValue(HttpServletRequest request, String cookieName) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }

        for (Cookie cookie : cookies) {
            if (cookieName.equals(cookie.getName()) && cookie.getValue() != null && !cookie.getValue().isBlank()) {
                return cookie.getValue();
            }
        }

        return null;
    }

    private ResponseCookie buildCookie(String name, String value, boolean httpOnly, int maxAgeSeconds) {
        return ResponseCookie.from(name, value)
            .httpOnly(httpOnly)
            .secure(cookieSecure)
            .sameSite(cookieSameSite)
            .path(cookiePath)
            .maxAge(maxAgeSeconds)
            .build();
    }
}
