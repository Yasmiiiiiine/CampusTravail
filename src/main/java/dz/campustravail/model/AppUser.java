package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Compte d'accès. Le mot de passe stocké est toujours un hash BCrypt. */
@Entity
@Table(name = "app_user", uniqueConstraints = @UniqueConstraint(name = "uk_app_user_email", columnNames = "email"))
public class AppUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 180)
    private String email;
    @Column(name = "mot_de_passe_hash", nullable = false, length = 100)
    private String passwordHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private UserRole role;
    @Column(nullable = false)
    private boolean active = true;
    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = false;
    @Column(name = "date_creation", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected AppUser() { }
    public AppUser(String email, String passwordHash, UserRole role) {
        this.email = email; this.passwordHash = passwordHash; this.role = role; this.active = true;
    }
    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public UserRole getRole() { return role; }
    public boolean isActive() { return active; }
    public boolean isEmailVerified() { return emailVerified; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setActive(boolean active) { this.active = active; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public void anonymizeEmail(String anonymized) { this.email = anonymized; this.active = false; }
}
