package dz.campustravail.controller;

import dz.campustravail.model.AppUser;
import dz.campustravail.model.ConsentType;
import dz.campustravail.model.UserConsent;
import dz.campustravail.repository.AppUserRepository;
import dz.campustravail.repository.UserConsentRepository;
import dz.campustravail.service.AuditService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/** Gestion des consentements explicites du diplômé (visibilité, partage, traitement). */
@RestController
@RequestMapping("/api/student/me/consents")
public class ConsentController {
    private final UserConsentRepository consents;
    private final AppUserRepository users;
    private final AuditService audit;

    public ConsentController(UserConsentRepository consents, AppUserRepository users, AuditService audit) {
        this.consents = consents;
        this.users = users;
        this.audit = audit;
    }

    public record ConsentView(ConsentType type, boolean granted, LocalDateTime updatedAt) { }
    public record ConsentUpdateRequest(@NotNull ConsentType type, @NotNull Boolean granted) { }

    @GetMapping
    @Transactional(readOnly = true)
    public List<ConsentView> list(Authentication auth) {
        return consents.findByUser_EmailIgnoreCase(auth.getName()).stream()
                .map(c -> new ConsentView(c.getConsentType(), c.isGranted(), c.getUpdatedAt()))
                .toList();
    }

    @PutMapping
    @Transactional
    public ConsentView upsert(@Valid @RequestBody ConsentUpdateRequest r, Authentication auth) {
        AppUser u = users.findByEmailIgnoreCase(auth.getName()).orElseThrow();
        UserConsent c = consents.findByUser_EmailIgnoreCaseAndConsentType(auth.getName(), r.type())
                .orElseGet(() -> new UserConsent(u, r.type(), r.granted()));
        c.update(r.granted());
        consents.save(c);
        audit.record(auth.getName(), "UPDATE_CONSENT", "UserConsent", c.getId(), r.type() + "=" + r.granted());
        return new ConsentView(c.getConsentType(), c.isGranted(), c.getUpdatedAt());
    }
}
