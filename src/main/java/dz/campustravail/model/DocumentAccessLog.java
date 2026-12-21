package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Journalisation de chaque opération sur un document privé (dépôt, téléchargement, suppression). */
@Entity
@Table(name = "document_access_log", indexes = {
        @Index(name = "idx_doc_access_document", columnList = "document_id, date_acces")
})
public class DocumentAccessLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id", nullable = false)
    private Document document;

    @Column(name = "acteur_email", nullable = false, length = 180)
    private String actorEmail;

    @Column(nullable = false, length = 30)
    private String action;

    @Column(name = "date_acces", nullable = false)
    private LocalDateTime accessedAt = LocalDateTime.now();

    protected DocumentAccessLog() { }

    public DocumentAccessLog(Document document, String actorEmail, String action) {
        this.document = document;
        this.actorEmail = actorEmail;
        this.action = action;
    }

    public Long getId() { return id; }
    public Document getDocument() { return document; }
    public String getActorEmail() { return actorEmail; }
    public String getAction() { return action; }
    public LocalDateTime getAccessedAt() { return accessedAt; }
}
