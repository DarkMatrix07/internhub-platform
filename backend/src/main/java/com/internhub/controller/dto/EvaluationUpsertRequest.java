package com.internhub.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record EvaluationUpsertRequest(
    @NotBlank String studentId,
    @NotBlank String internshipId,
    @NotBlank String score,
    @NotBlank String remarks,
    @NotBlank @Pattern(regexp = "completed|incomplete") String completionStatus
) {}
