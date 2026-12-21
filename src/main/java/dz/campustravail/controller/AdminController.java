package dz.campustravail.controller;

import dz.campustravail.dto.AuthDtos.AccountView;
import dz.campustravail.dto.OfferDtos.PageResponse;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import dz.campustravail.service.AuditService;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AppUserRepository users;
    private final StudentRepository students;
    private final JobOfferRepository offers;
    private final ApplicationRepository applications;
    private final AuditLogRepository auditLogs;
    private final AuditService audit;

    public AdminController(AppUserRepository u, StudentRepository s, JobOfferRepository o,
                           ApplicationRepository a, AuditLogRepository al, AuditService audit) {
        this.users = u;
        this.students = s;
        this.offers = o;
        this.applications = a;
        this.auditLogs = al;
        this.audit = audit;
    }

    public record AuditLogView(Long id, String actorEmail, String action, String targetType,
                               String targetId, LocalDateTime createdAt, String details) { }

    @GetMapping("/users")
    public List<AccountView> users() {
        return users.findAll().stream()
                .map(u -> new AccountView(u.getId(), u.getEmail(), u.getRole(), u.isActive()))
                .toList();
    }

    @PatchMapping("/users/{id}/active")
    @Transactional
    public AccountView active(@PathVariable Long id, @RequestParam boolean value, java.security.Principal p) {
        AppUser u = users.findById(id).orElseThrow();
        u.setActive(value);
        audit.record(p.getName(), "SET_ACCOUNT_ACTIVE", "AppUser", id, String.valueOf(value));
        return new AccountView(id, u.getEmail(), u.getRole(), u.isActive());
    }

    @GetMapping("/metrics")
    @Transactional(readOnly = true)
    public Map<String, Object> metrics() {
        Map<String, Long> byRole = new LinkedHashMap<>();
        for (UserRole r : UserRole.values()) {
            byRole.put(r.name(), users.countByRole(r));
        }
        return Map.of(
                "totalUsers", users.count(),
                "activeUsers", users.countByActiveTrue(),
                "usersByRole", byRole,
                "totalOffers", offers.count(),
                "openOffers", offers.countByStatus(OfferStatus.OUVERTE),
                "totalApplications", applications.count(),
                "verifiedGraduates", students.countByVerificationStatus(VerificationStatus.VERIFIE_PAR_UNIVERSITE),
                "pendingVerifications", students.countByVerificationStatus(VerificationStatus.EN_ATTENTE)
                        + students.countByVerificationStatus(VerificationStatus.NON_VERIFIE),
                "auditEvents", auditLogs.count()
        );
    }

    @GetMapping("/audit-logs")
    @Transactional(readOnly = true)
    public PageResponse<AuditLogView> auditLogs(@RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(100, Math.max(1, size));
        Page<AuditLog> res = auditLogs.findAllByOrderByCreatedAtDesc(PageRequest.of(Math.max(0, page), safeSize));
        List<AuditLogView> items = res.getContent().stream()
                .map(l -> new AuditLogView(l.getId(), l.getActorEmail(), l.getAction(), l.getTargetType(),
                        l.getTargetId(), l.getCreatedAt(), l.getDetails()))
                .toList();
        return new PageResponse<>(items, res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }
}
