package com.internhub.auth;

public record UserDto(
    String id,
    String name,
    String email,
    String role
) {}
