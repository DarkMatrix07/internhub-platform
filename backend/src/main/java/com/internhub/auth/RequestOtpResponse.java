package com.internhub.auth;

public record RequestOtpResponse(
    boolean success,
    String message,
    String devOtp
) {}
