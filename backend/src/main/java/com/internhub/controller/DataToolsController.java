package com.internhub.controller;

import com.internhub.auth.MessageResponse;
import com.internhub.controller.dto.DatasetDto;
import com.internhub.service.DataToolsService;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/data")
public class DataToolsController {

    private final DataToolsService dataToolsService;

    public DataToolsController(DataToolsService dataToolsService) {
        this.dataToolsService = dataToolsService;
    }

    @GetMapping("/export")
    @PreAuthorize("hasRole('ADMIN')")
    public DatasetDto exportAll() {
        return dataToolsService.exportAll();
    }

    @PostMapping("/import")
    @PreAuthorize("hasRole('ADMIN')")
    public MessageResponse importAll(@RequestBody Map<String, Object> payload) {
        dataToolsService.importAll(payload);
        return new MessageResponse(true, "Import completed.");
    }

    @PostMapping("/reset")
    @PreAuthorize("hasRole('ADMIN')")
    public MessageResponse reset() {
        dataToolsService.resetAndSeed();
        return new MessageResponse(true, "Reset completed.");
    }
}
