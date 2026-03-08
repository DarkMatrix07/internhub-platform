package com.internhub.controller.dto;

public record PublicUserDto(
    String id,
    String name,
    String email,
    String role
) {}
