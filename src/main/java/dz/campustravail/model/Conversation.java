package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Conversation privée strictement rattachée à une candidature existante. */
@Entity
@Table(name = "conversation")
public class Conversation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private Application application;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected Conversation() { }

    public Conversation(Application application) {
        this.application = application;
    }

    public Long getId() { return id; }
    public Application getApplication() { return application; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
