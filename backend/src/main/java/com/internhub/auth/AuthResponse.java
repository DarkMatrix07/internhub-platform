package com.internhub.auth;

public record AuthResponse(
    String accessToken,
    String refreshToken,
    UserDto user
) {}
