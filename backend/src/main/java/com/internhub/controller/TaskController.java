package com.internhub.controller;

import com.internhub.controller.dto.TaskAssignRequest;
import com.internhub.domain.TaskEntity;
import com.internhub.service.DomainService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final DomainService domainService;

    public TaskController(DomainService domainService) {
        this.domainService = domainService;
    }

    @GetMapping("/student/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<TaskEntity> studentTasks(Authentication authentication) {
        return domainService.listTasksForStudent(String.valueOf(authentication.getPrincipal()));
    }

    @GetMapping("/admin/me")
    @PreAuthorize("hasRole('ADMIN')")
    public List<TaskEntity> adminTasks(Authentication authentication) {
        return domainService.listTasksForAdmin(String.valueOf(authentication.getPrincipal()));
    }

    @PostMapping("/admin/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public List<TaskEntity> assign(Authentication authentication, @Valid @RequestBody TaskAssignRequest request) {
        return domainService.assignTask(String.valueOf(authentication.getPrincipal()), request);
    }

    @DeleteMapping("/admin/{taskId}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(Authentication authentication, @PathVariable String taskId) {
        domainService.deleteTask(String.valueOf(authentication.getPrincipal()), taskId);
    }

    @PatchMapping("/student/{taskId}/complete")
    @PreAuthorize("hasRole('STUDENT')")
    public TaskEntity complete(Authentication authentication, @PathVariable String taskId) {
        return domainService.markTaskCompleted(String.valueOf(authentication.getPrincipal()), taskId);
    }
}
