package dz.campustravail.model;

import jakarta.persistence.*;

/** Bloc professionnel modifiable par le diplômé, séparé des données académiques. */
@Entity
@Table(name = "student_profile", indexes = @Index(name = "idx_profile_disponibilite", columnList = "disponibilite"))
public class StudentProfile {
    @Id
    @Column(name = "student_id")
    private Long studentId;
    @MapsId @OneToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "student_id")
    private Student student;
    @Column(columnDefinition = "text") private String bio;
    @Column(name = "chemin_cv", length = 500) private String cvPath;
    @Column(name = "competences", columnDefinition = "text") private String skills = "";
    @Column(name = "langues", columnDefinition = "text") private String languages = "";
    @Column(name = "experiences", columnDefinition = "text") private String experiences = "";
    @Column(length = 100) private String city;
    @Enumerated(EnumType.STRING) @Column(name = "disponibilite", nullable = false, length = 20)
    private Availability availability = Availability.DISPONIBLE;
    @Column(name = "profil_visible", nullable = false) private boolean visible = true;

    protected StudentProfile() { }
    public StudentProfile(Student student, String bio, String skills, String languages, String experiences,
                          String city, Availability availability, boolean visible) {
        this.student = student; this.bio = bio; this.skills = skills; this.languages = languages;
        this.experiences = experiences; this.city = city; this.availability = availability; this.visible = visible;
    }
    public Long getStudentId() { return studentId; }
    public Student getStudent() { return student; }
    public String getBio() { return bio; }
    public String getCvPath() { return cvPath; }
    public String getSkills() { return skills; }
    public String getLanguages() { return languages; }
    public String getExperiences() { return experiences; }
    public String getCity() { return city; }
    public Availability getAvailability() { return availability; }
    public boolean isVisible() { return visible; }
    public void update(String bio, String skills, String languages, String experiences, String city, boolean visible) {
        this.bio = bio; this.skills = skills; this.languages = languages; this.experiences = experiences;
        this.city = city; this.visible = visible;
    }
    public void setCvPath(String cvPath) { this.cvPath = cvPath; }
    public void setAvailability(Availability availability) { this.availability = availability; }
}
