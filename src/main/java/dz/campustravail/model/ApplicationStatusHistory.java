package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Trace chaque transition d'état d'une candidature. */
@Entity
@Table(name = "application_status_history", indexes = @Index(name = "idx_history_application_date", columnList = "application_id, date_changement"))
public class ApplicationStatusHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "application_id", nullable = false) private Application application;
    @Enumerated(EnumType.STRING) @Column(name = "ancien_statut", length = 32) private ApplicationStatus oldStatus;
    @Enumerated(EnumType.STRING) @Column(name = "nouveau_statut", nullable = false, length = 32) private ApplicationStatus newStatus;
    @Column(name = "date_changement", nullable = false) private LocalDateTime changedAt = LocalDateTime.now();
    @Column(name = "auteur", nullable = false, length = 180) private String authorEmail;
    @Column(name = "commentaire", columnDefinition = "text") private String comment;

    protected ApplicationStatusHistory() { }
    public ApplicationStatusHistory(Application application, ApplicationStatus oldStatus, ApplicationStatus newStatus, String authorEmail, String comment) {
        this.application = application; this.oldStatus = oldStatus; this.newStatus = newStatus; this.authorEmail = authorEmail; this.comment = comment;
    }
    public Long getId() { return id; }
    public ApplicationStatus getOldStatus() { return oldStatus; }
    public ApplicationStatus getNewStatus() { return newStatus; }
    public LocalDateTime getChangedAt() { return changedAt; }
    public String getAuthorEmail() { return authorEmail; }
    public String getComment() { return comment; }
}
