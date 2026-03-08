package com.internhub.controller;

import com.internhub.controller.dto.EvaluationUpsertRequest;
import com.internhub.domain.EvaluationEntity;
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
@RequestMapping("/api/v1/evaluations")
public class EvaluationController {

    private final DomainService domainService;

    public EvaluationController(DomainService domainService) {
        this.domainService = domainService;
    }

    @GetMapping("/student/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<EvaluationEntity> studentEvaluations(Authentication authentication) {
        return domainService.listEvaluationsForStudent(String.valueOf(authentication.getPrincipal()));
    }

    @GetMapping("/admin/me")
    @PreAuthorize("hasRole('ADMIN')")
    public List<EvaluationEntity> adminEvaluations(Authentication authentication) {
        return domainService.listEvaluationsForAdmin(String.valueOf(authentication.getPrincipal()));
    }

    @PostMapping("/admin/upsert")
    @PreAuthorize("hasRole('ADMIN')")
    public EvaluationEntity upsert(Authentication authentication, @Valid @RequestBody EvaluationUpsertRequest request) {
        return domainService.upsertEvaluation(String.valueOf(authentication.getPrincipal()), request);
    }
}
