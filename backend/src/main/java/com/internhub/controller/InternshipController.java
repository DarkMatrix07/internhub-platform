package com.internhub.controller;

import com.internhub.common.ApiException;
import com.internhub.controller.dto.InternshipCreateRequest;
import com.internhub.domain.InternshipEntity;
import com.internhub.service.DomainService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/internships")
public class InternshipController {

    private final DomainService domainService;

    public InternshipController(DomainService domainService) {
        this.domainService = domainService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','STUDENT')")
    public List<InternshipEntity> all() {
        return domainService.listInternships();
    }

    @GetMapping("/admin/me")
    @PreAuthorize("hasRole('ADMIN')")
    public List<InternshipEntity> myInternships(Authentication authentication) {
        return domainService.listInternshipsByAdmin(String.valueOf(authentication.getPrincipal()));
    }

    @PostMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public InternshipEntity create(Authentication authentication, @Valid @RequestBody InternshipCreateRequest request) {
        return domainService.createInternship(String.valueOf(authentication.getPrincipal()), request);
    }

    @DeleteMapping("/admin/{internshipId}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(Authentication authentication, @PathVariable String internshipId) {
        if (authentication == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        domainService.deleteInternship(String.valueOf(authentication.getPrincipal()), internshipId);
    }
}
