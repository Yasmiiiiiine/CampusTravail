package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Trace immuable de chaque décision de vérification académique (validation, rejet, révocation). */
@Entity
@Table(name = "verification_event", indexes = {
        @Index(name = "idx_verif_event_student", columnList = "student_id, date_decision"),
        @Index(name = "idx_verif_event_university", columnList = "university_id, date_decision")
})
public class VerificationEvent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "university_id", nullable = false)
    private University university;

    @Column(name = "verificateur_email", nullable = false, length = 180)
    private String verifierEmail;

    @Enumerated(EnumType.STRING)
    @Column(name = "ancien_statut", length = 35)
    private VerificationStatus oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "nouveau_statut", nullable = false, length = 35)
    private VerificationStatus newStatus;

    @Column(name = "source_verification", nullable = false, length = 30)
    private String source = "MANUEL";

    @Column(name = "motif", columnDefinition = "text")
    private String reason;

    @Column(name = "date_decision", nullable = false)
    private LocalDateTime decidedAt = LocalDateTime.now();

    protected VerificationEvent() { }

    public VerificationEvent(Student student, University university, String verifierEmail,
                             VerificationStatus oldStatus, VerificationStatus newStatus,
                             String source, String reason) {
        this.student = student;
        this.university = university;
        this.verifierEmail = verifierEmail;
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
        this.source = (source == null || source.isBlank()) ? "MANUEL" : source.trim().toUpperCase();
        this.reason = reason;
    }

    public Long getId() { return id; }
    public Student getStudent() { return student; }
    public University getUniversity() { return university; }
    public String getVerifierEmail() { return verifierEmail; }
    public VerificationStatus getOldStatus() { return oldStatus; }
    public VerificationStatus getNewStatus() { return newStatus; }
    public String getSource() { return source; }
    public String getReason() { return reason; }
    public LocalDateTime getDecidedAt() { return decidedAt; }
}
