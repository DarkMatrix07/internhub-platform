package com.internhub.controller.dto;

import jakarta.validation.constraints.NotBlank;

public record ApplyRequest(@NotBlank String internshipId) {}
