package com.internhub.controller;

import com.internhub.controller.dto.ApplicationStatusRequest;
import com.internhub.controller.dto.ApplyRequest;
import com.internhub.domain.ApplicationEntity;
import com.internhub.service.DomainService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {

    private final DomainService domainService;

    public ApplicationController(DomainService domainService) {
        this.domainService = domainService;
    }

    @GetMapping("/student/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<ApplicationEntity> studentApplications(Authentication authentication) {
        return domainService.listApplicationsByStudent(String.valueOf(authentication.getPrincipal()));
    }

    @GetMapping("/internship/{internshipId}")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ApplicationEntity> internshipApplications(Authentication authentication, @PathVariable String internshipId) {
        return domainService.listApplicationsByInternship(String.valueOf(authentication.getPrincipal()), internshipId);
    }

    @PostMapping("/student/apply")
    @PreAuthorize("hasRole('STUDENT')")
    public ApplicationEntity apply(Authentication authentication, @Valid @RequestBody ApplyRequest request) {
        return domainService.apply(request.internshipId(), String.valueOf(authentication.getPrincipal()));
    }

    @PatchMapping("/admin/{applicationId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApplicationEntity updateStatus(
        Authentication authentication,
        @PathVariable String applicationId,
        @Valid @RequestBody ApplicationStatusRequest request
    ) {
        return domainService.updateApplicationStatus(String.valueOf(authentication.getPrincipal()), applicationId, request);
    }
}
