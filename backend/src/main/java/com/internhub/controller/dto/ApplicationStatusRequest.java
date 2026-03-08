package com.internhub.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ApplicationStatusRequest(
    @NotBlank @Pattern(regexp = "pending|approved|rejected") String status
) {}
