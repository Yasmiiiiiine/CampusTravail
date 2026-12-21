package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Consentement explicite et horodaté (confidentialité et partage de profil). */
@Entity
@Table(name = "user_consent", uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_consent", columnNames = {"user_id", "consent_type"})
})
public class UserConsent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Enumerated(EnumType.STRING)
    @Column(name = "consent_type", nullable = false, length = 40)
    private ConsentType consentType;

    @Column(nullable = false)
    private boolean granted;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    protected UserConsent() { }

    public UserConsent(AppUser user, ConsentType consentType, boolean granted) {
        this.user = user;
        this.consentType = consentType;
        this.granted = granted;
    }

    public Long getId() { return id; }
    public AppUser getUser() { return user; }
    public ConsentType getConsentType() { return consentType; }
    public boolean isGranted() { return granted; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void update(boolean granted) {
        this.granted = granted;
        this.updatedAt = LocalDateTime.now();
    }
}
