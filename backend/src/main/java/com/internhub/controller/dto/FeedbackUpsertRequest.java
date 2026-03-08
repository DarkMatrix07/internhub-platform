package com.internhub.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record FeedbackUpsertRequest(
    @NotBlank String studentId,
    @NotBlank String internshipId,
    @NotBlank @Pattern(regexp = "[1-5]") String rating,
    @NotBlank String comment
) {}
