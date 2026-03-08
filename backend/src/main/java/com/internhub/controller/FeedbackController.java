package com.internhub.controller;

import com.internhub.controller.dto.FeedbackUpsertRequest;
import com.internhub.domain.FeedbackEntity;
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
@RequestMapping("/api/v1/feedback")
public class FeedbackController {

    private final DomainService domainService;

    public FeedbackController(DomainService domainService) {
        this.domainService = domainService;
    }

    @GetMapping("/student/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<FeedbackEntity> studentFeedback(Authentication authentication) {
        return domainService.listFeedbackForStudent(String.valueOf(authentication.getPrincipal()));
    }

    @GetMapping("/admin/me")
    @PreAuthorize("hasRole('ADMIN')")
    public List<FeedbackEntity> adminFeedback(Authentication authentication) {
        return domainService.listFeedbackForAdmin(String.valueOf(authentication.getPrincipal()));
    }

    @PostMapping("/admin/upsert")
    @PreAuthorize("hasRole('ADMIN')")
    public FeedbackEntity upsert(Authentication authentication, @Valid @RequestBody FeedbackUpsertRequest request) {
        return domainService.upsertFeedback(String.valueOf(authentication.getPrincipal()), request);
    }
}
