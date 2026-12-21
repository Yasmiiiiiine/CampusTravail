package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Référence vers un document privé gardé hors du dossier public, avec métadonnées de sécurité. */
@Entity
@Table(name = "document")
public class Document {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DocumentType type;

    @Column(name = "chemin_prive", nullable = false, length = 500)
    private String path;

    @Column(name = "nom_original", length = 255)
    private String originalFilename;

    @Column(name = "type_mime", length = 120)
    private String mimeType;

    @Column(name = "taille_octets")
    private Long sizeBytes;

    @Column(name = "sha256_hash", length = 64)
    private String sha256Hash;

    @Column(name = "date_ajout", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected Document() { }

    public Document(Student student, DocumentType type, String path) {
        this.student = student;
        this.type = type;
        this.path = path;
    }

    public Document(Student student, DocumentType type, String path, String originalFilename,
                    String mimeType, Long sizeBytes, String sha256Hash) {
        this.student = student;
        this.type = type;
        this.path = path;
        this.originalFilename = originalFilename;
        this.mimeType = mimeType;
        this.sizeBytes = sizeBytes;
        this.sha256Hash = sha256Hash;
    }

    public Long getId() { return id; }
    public Student getStudent() { return student; }
    public DocumentType getType() { return type; }
    public String getPath() { return path; }
    public String getOriginalFilename() { return originalFilename; }
    public String getMimeType() { return mimeType; }
    public Long getSizeBytes() { return sizeBytes; }
    public String getSha256Hash() { return sha256Hash; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
