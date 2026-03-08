package com.internhub.controller.dto;

import jakarta.validation.constraints.NotBlank;

public record TaskAssignRequest(
    @NotBlank String internshipId,
    @NotBlank String title,
    @NotBlank String description,
    @NotBlank String dueDate
) {}
