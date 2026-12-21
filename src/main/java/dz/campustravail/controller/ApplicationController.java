package dz.campustravail.controller;

import dz.campustravail.dto.ApplicationDtos.*;
import dz.campustravail.service.ApplicationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class ApplicationController {
    private final ApplicationService service;

    public ApplicationController(ApplicationService s) {
        service = s;
    }

    @GetMapping("/api/student/applications")
    public List<ApplicationDto> student(Authentication a) {
        return service.studentApplications(a.getName());
    }

    @PostMapping("/api/student/applications")
    public ApplicationDto apply(@Valid @RequestBody ApplyRequest r, Authentication a) {
        return service.apply(a.getName(), r);
    }

    /** Alias REST conforme au rapport d'audit (POST /api/jobs/{id}/applications). */
    @PostMapping("/api/jobs/{id}/applications")
    @PreAuthorize("hasRole('STUDENT')")
    public ApplicationDto applyToJob(@PathVariable Long id, Authentication a) {
        return service.apply(a.getName(), new ApplyRequest(id));
    }

    @PostMapping("/api/student/applications/draft")
    public ApplicationDto draft(@Valid @RequestBody ApplyRequest r, Authentication a) {
        return service.saveDraft(a.getName(), r);
    }

    @PostMapping("/api/student/applications/{id}/submit")
    public ApplicationDto submit(@PathVariable Long id, Authentication a) {
        return service.submitDraft(a.getName(), id);
    }

    @PostMapping("/api/student/applications/{id}/withdraw")
    public ApplicationDto withdraw(@PathVariable Long id, Authentication a) {
        return service.withdraw(a.getName(), id);
    }

    @GetMapping("/api/company/applications")
    public List<ApplicationDto> company(Authentication a) {
        return service.companyApplications(a.getName());
    }

    @PatchMapping("/api/company/applications/{id}/status")
    public ApplicationDto status(@PathVariable Long id, @Valid @RequestBody StatusRequest r, Authentication a) {
        return service.updateStatus(a.getName(), id, r);
    }

    /** Alias REST conforme au rapport d'audit (PATCH /api/applications/{id}/status). */
    @PatchMapping("/api/applications/{id}/status")
    @PreAuthorize("hasRole('COMPANY')")
    public ApplicationDto statusAlias(@PathVariable Long id, @Valid @RequestBody StatusRequest r, Authentication a) {
        return service.updateStatus(a.getName(), id, r);
    }
}
