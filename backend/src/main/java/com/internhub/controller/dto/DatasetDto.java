package com.internhub.controller.dto;

import java.util.List;
import java.util.Map;

public record DatasetDto(
    List<Map<String, Object>> users,
    List<Map<String, Object>> internships,
    List<Map<String, Object>> applications,
    List<Map<String, Object>> tasks,
    List<Map<String, Object>> reports,
    List<Map<String, Object>> feedbacks,
    List<Map<String, Object>> evaluations
) {}
