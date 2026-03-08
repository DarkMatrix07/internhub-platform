package com.internhub.auth;

public record MessageResponse(
    boolean success,
    String message
) {}
