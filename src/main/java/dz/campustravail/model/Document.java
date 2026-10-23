package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Référence vers un document privé gardé hors du dossier public. */
@Entity @Table(name="document")
public class Document {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional=false,fetch=FetchType.LAZY) @JoinColumn(name="student_id",nullable=false) private Student student;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=30) private DocumentType type;
    @Column(name="chemin_prive",nullable=false,length=500) private String path;
    @Column(name="date_ajout",nullable=false) private LocalDateTime createdAt=LocalDateTime.now();
    protected Document() { }
    public Document(Student student,DocumentType type,String path){this.student=student;this.type=type;this.path=path;}
    public Long getId(){return id;} public Student getStudent(){return student;} public DocumentType getType(){return type;} public String getPath(){return path;} public LocalDateTime getCreatedAt(){return createdAt;}
}
