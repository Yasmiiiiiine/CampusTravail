package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Journal minimal des actions de consultation et de modification. */
@Entity
@Table(name = "audit_log", indexes = @Index(name = "idx_audit_date", columnList = "date_action"))
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "acteur_email", nullable = false, length = 180) private String actorEmail;
    @Column(nullable = false, length = 80) private String action;
    @Column(name = "type_cible", nullable = false, length = 80) private String targetType;
    @Column(name = "id_cible", length = 80) private String targetId;
    @Column(name = "date_action", nullable = false) private LocalDateTime createdAt = LocalDateTime.now();
    @Column(columnDefinition = "text") private String details;

    protected AuditLog() { }
    public AuditLog(String actorEmail, String action, String targetType, String targetId, String details) {
        this.actorEmail = actorEmail; this.action = action; this.targetType = targetType; this.targetId = targetId; this.details = details;
    }
    public Long getId() { return id; }
    public String getActorEmail() { return actorEmail; }
    public String getAction() { return action; }
    public String getTargetType() { return targetType; }
    public String getTargetId() { return targetId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getDetails() { return details; }
}
