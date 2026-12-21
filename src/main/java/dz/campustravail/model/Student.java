package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/** Bloc académique. Seul le compte de l'université propriétaire peut le modifier. */
@Entity
@Table(name = "student", uniqueConstraints = @UniqueConstraint(name = "uk_student_matricule", columnNames = "matricule"),
       indexes = {@Index(name = "idx_student_specialite", columnList = "specialite"), @Index(name = "idx_student_verification", columnList = "statut_verification")})
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "university_id", nullable = false)
    private University university;
    @OneToOne(optional = false) @JoinColumn(name = "user_id", nullable = false, unique = true)
    private AppUser user;
    @Column(nullable = false, length = 40)
    private String matricule;
    @Column(name = "nom", nullable = false, length = 80)
    private String lastName;
    @Column(name = "prenom", nullable = false, length = 80)
    private String firstName;
    @Column(name = "date_naissance")
    private LocalDate birthDate;
    @Column(name = "diplome", nullable = false, length = 150)
    private String diploma;
    @Column(name = "specialite", nullable = false, length = 150)
    private String specialty;
    @Column(name = "niveau_etudes", nullable = false, length = 80)
    private String studyLevel;
    @Column(name = "annee_obtention")
    private Integer graduationYear;
    private Double average;
    @Enumerated(EnumType.STRING) @Column(name = "statut_verification", nullable = false, length = 35)
    private VerificationStatus verificationStatus = VerificationStatus.NON_VERIFIE;
    @Column(name = "date_verification")
    private LocalDateTime verifiedAt;
    @Column(name = "verification_proof_code", length = 64, unique = true)
    private String verificationProofCode;
    @OneToOne(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private StudentProfile profile;

    protected Student() { }
    public Student(University university, AppUser user, String matricule, String lastName, String firstName,
                   LocalDate birthDate, String diploma, String specialty, String studyLevel,
                   Integer graduationYear, Double average, VerificationStatus verificationStatus) {
        this.university = university; this.user = user; this.matricule = matricule; this.lastName = lastName;
        this.firstName = firstName; this.birthDate = birthDate; this.diploma = diploma; this.specialty = specialty;
        this.studyLevel = studyLevel; this.graduationYear = graduationYear; this.average = average;
        this.verificationStatus = verificationStatus;
        if (verificationStatus == VerificationStatus.VERIFIE_PAR_UNIVERSITE) {
            this.verifiedAt = LocalDateTime.now();
            this.verificationProofCode = java.util.UUID.randomUUID().toString();
        }
    }
    public Long getId() { return id; }
    public University getUniversity() { return university; }
    public AppUser getUser() { return user; }
    public String getMatricule() { return matricule; }
    public String getLastName() { return lastName; }
    public String getFirstName() { return firstName; }
    public LocalDate getBirthDate() { return birthDate; }
    public String getDiploma() { return diploma; }
    public String getSpecialty() { return specialty; }
    public String getStudyLevel() { return studyLevel; }
    public Integer getGraduationYear() { return graduationYear; }
    public Double getAverage() { return average; }
    public VerificationStatus getVerificationStatus() { return verificationStatus; }
    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public String getVerificationProofCode() { return verificationProofCode; }
    public StudentProfile getProfile() { return profile; }
    public void setProfile(StudentProfile profile) { this.profile = profile; }
    public void updateAcademic(String diploma, String specialty, String studyLevel, Integer graduationYear,
                              Double average, VerificationStatus verificationStatus) {
        this.diploma = diploma; this.specialty = specialty; this.studyLevel = studyLevel;
        this.graduationYear = graduationYear; this.average = average; this.verificationStatus = verificationStatus;
        if (verificationStatus == VerificationStatus.VERIFIE_PAR_UNIVERSITE) {
            this.verifiedAt = LocalDateTime.now();
            if (this.verificationProofCode == null || this.verificationProofCode.isBlank()) {
                this.verificationProofCode = java.util.UUID.randomUUID().toString();
            }
        } else {
            this.verifiedAt = null;
        }
    }
    public void setVerificationDecision(VerificationStatus status) {
        this.verificationStatus = status;
        if (status == VerificationStatus.VERIFIE_PAR_UNIVERSITE) {
            this.verifiedAt = LocalDateTime.now();
            if (this.verificationProofCode == null || this.verificationProofCode.isBlank()) {
                this.verificationProofCode = java.util.UUID.randomUUID().toString();
            }
        } else {
            this.verifiedAt = null;
        }
    }
    /** Anonymisation des données personnelles (loi 18-07) sans casser les clés étrangères d'historique. */
    public void anonymizePersonalData() {
        this.firstName = "Supprimé";
        this.lastName = "X.";
        this.matricule = "DEL-" + this.id;
        this.birthDate = null;
        this.average = null;
        this.verificationProofCode = null;
        this.verificationStatus = VerificationStatus.NON_VERIFIE;
        this.verifiedAt = null;
    }
}
