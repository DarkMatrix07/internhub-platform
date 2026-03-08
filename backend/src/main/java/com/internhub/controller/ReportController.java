package com.internhub.controller;

import com.internhub.controller.dto.ReportCreateRequest;
import com.internhub.domain.ReportEntity;
import com.internhub.service.DomainService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final DomainService domainService;

    public ReportController(DomainService domainService) {
        this.domainService = domainService;
    }

    @GetMapping("/student/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<ReportEntity> studentReports(Authentication authentication) {
        return domainService.listReportsForStudent(String.valueOf(authentication.getPrincipal()));
    }

    @GetMapping("/admin/me")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ReportEntity> adminReports(Authentication authentication) {
        return domainService.listReportsForAdmin(String.valueOf(authentication.getPrincipal()));
    }

    @PostMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public ReportEntity create(Authentication authentication, @Valid @RequestBody ReportCreateRequest request) {
        return domainService.createReport(String.valueOf(authentication.getPrincipal()), request);
    }
}
