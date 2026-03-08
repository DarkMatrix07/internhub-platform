package com.internhub.controller.dto;

import jakarta.validation.constraints.NotBlank;

public record ReportCreateRequest(
    @NotBlank String internshipId,
    @NotBlank String week,
    @NotBlank String summary,
    @NotBlank String challenges,
    @NotBlank String learning
) {}
