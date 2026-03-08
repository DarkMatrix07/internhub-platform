package com.internhub.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InternshipCreateRequest(
    @NotBlank String title,
    @NotBlank String description,
    @NotBlank String skills,
    @NotBlank String duration,
    @NotBlank String stipend,
    @NotBlank String deadline
) {}
