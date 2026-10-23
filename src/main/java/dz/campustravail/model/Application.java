package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Candidature unique d'un étudiant à une offre. Elle n'est jamais supprimée. */
@Entity
@Table(name = "application", uniqueConstraints = @UniqueConstraint(name = "uk_application_student_offer", columnNames = {"student_id", "job_offer_id"}),
       indexes = @Index(name = "idx_application_statut", columnList = "status"))
public class Application {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false) private Student student;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "job_offer_id", nullable = false) private JobOffer jobOffer;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 32) private ApplicationStatus status;
    @Column(name = "date_candidature", nullable = false) private LocalDateTime appliedAt;
    @Column(name = "date_mise_a_jour", nullable = false) private LocalDateTime updatedAt;
    @Column(name = "note_recruteur", columnDefinition = "text") private String recruiterNote;
    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("changedAt ASC") private java.util.List<ApplicationStatusHistory> history = new java.util.ArrayList<>();

    protected Application() { }
    public Application(Student student, JobOffer jobOffer) {
        this.student = student; this.jobOffer = jobOffer; this.status = ApplicationStatus.APPLIED;
        this.appliedAt = LocalDateTime.now(); this.updatedAt = this.appliedAt;
    }
    public Application(Student student, JobOffer jobOffer, ApplicationStatus initialStatus) {
        this(student, jobOffer); this.status = initialStatus;
    }
    public Long getId() { return id; }
    public Student getStudent() { return student; }
    public JobOffer getJobOffer() { return jobOffer; }
    public ApplicationStatus getStatus() { return status; }
    public LocalDateTime getAppliedAt() { return appliedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public String getRecruiterNote() { return recruiterNote; }
    public java.util.List<ApplicationStatusHistory> getHistory() { return history; }
    public void changeStatus(ApplicationStatus next, String note) {
        this.status = next; this.updatedAt = LocalDateTime.now(); this.recruiterNote = note;
    }
    public void addHistory(ApplicationStatus oldStatus, ApplicationStatus newStatus, String authorEmail, String comment) {
        this.history.add(new ApplicationStatusHistory(this, oldStatus, newStatus, authorEmail, comment));
    }
}
