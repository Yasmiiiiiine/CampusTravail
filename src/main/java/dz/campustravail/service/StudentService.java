package dz.campustravail.service;

import dz.campustravail.dto.StudentDtos.*;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.util.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {
    private final StudentRepository students;
    private final UniversityRepository universities;
    private final VerificationEventRepository verificationEvents;
    private final AuditService audit;
    private final NotificationService notifications;
    private final EmailNotificationService emails;

    public StudentService(StudentRepository students, UniversityRepository universities,
                          VerificationEventRepository verificationEvents,
                          AuditService audit, NotificationService notifications,
                          EmailNotificationService emails) {
        this.students = students;
        this.universities = universities;
        this.verificationEvents = verificationEvents;
        this.audit = audit;
        this.notifications = notifications;
        this.emails = emails;
    }

    @Transactional
    public List<StudentPublicDto> search(String specialty, String skills, String level, String city, String actor) {
        var result = students.searchAvailable(Availability.DISPONIBLE, blank(specialty), blank(skills), blank(level), blank(city));
        audit.record(actor, "SEARCH_PUBLIC_PROFILES", "Student", null, "Résultats candidats publics");
        return result.stream().map(this::publicDto).toList();
    }

    @Transactional(readOnly = true)
    public StudentFullDto own(String email) {
        return full(students.findByUser_EmailIgnoreCase(email).orElseThrow());
    }

    @Transactional
    public StudentFullDto updateProfile(String email, ProfileUpdateRequest r) {
        var s = students.findByUser_EmailIgnoreCase(email).orElseThrow();
        s.getProfile().update(r.bio(), r.skills(), r.languages(), r.experiences(), r.city(), r.profileVisible());
        if (r.availability() != null) {
            if (s.getProfile().getAvailability() == Availability.EMPLOYE) {
                throw new IllegalArgumentException("Un profil recruté ne peut pas redevenir disponible dans ce prototype.");
            }
            s.getProfile().setAvailability(r.availability());
        }
        audit.record(email, "UPDATE_PROFILE", "Student", s.getId(), "Profil professionnel modifié");
        return full(s);
    }

    @Transactional(readOnly = true)
    public List<StudentFullDto> universityStudents(String email) {
        if (universities.findByUser_EmailIgnoreCase(email).isEmpty()) {
            throw new IllegalArgumentException("Université introuvable");
        }
        return students.findByUniversity_User_EmailIgnoreCase(email).stream().map(this::full).toList();
    }

    @Transactional(readOnly = true)
    public List<StudentFullDto> universityVerifications(String email, VerificationStatus status) {
        if (universities.findByUser_EmailIgnoreCase(email).isEmpty()) {
            throw new IllegalArgumentException("Université introuvable");
        }
        var list = (status == null)
                ? students.findByUniversity_User_EmailIgnoreCase(email)
                : students.findByUniversity_User_EmailIgnoreCaseAndVerificationStatus(email, status);
        return list.stream().map(this::full).toList();
    }

    @Transactional
    public StudentFullDto updateAcademic(String email, Long id, AcademicUpdateRequest r) {
        var s = ownedByUniversity(email, id);
        VerificationStatus old = s.getVerificationStatus();
        if (old == VerificationStatus.VERIFIE_PAR_UNIVERSITE && r.verificationStatus() == VerificationStatus.VERIFIE_PAR_UNIVERSITE) {
            throw new IllegalStateException("Ce dossier académique est verrouillé après validation. Révoquez d’abord la certification avec un motif avant de modifier ses données.");
        }
        s.updateAcademic(r.diploma(), r.specialty(), r.studyLevel(), r.graduationYear(), r.average(), r.verificationStatus());
        if (old != r.verificationStatus()) {
            verificationEvents.save(new VerificationEvent(s, s.getUniversity(), email, old, r.verificationStatus(), "MANUEL", "Mise à jour du dossier académique"));
            emails.send(s.getUser().getEmail(), "Campus Travail — Statut de votre diplôme",
                    "Le statut de vérification de votre diplôme est passé à : " + statusLabel(r.verificationStatus()) + ".");
        }
        audit.record(email, "UPDATE_ACADEMIC", "Student", id, "Données académiques modifiées par l'université");
        return full(s);
    }

    @Transactional
    public StudentFullDto decideVerification(String email, Long id, VerificationDecisionRequest r) {
        var s = ownedByUniversity(email, id);
        VerificationStatus next = r.status();
        String reason = r.reason() == null ? "" : r.reason().trim();
        if ((next == VerificationStatus.REJETE || next == VerificationStatus.REVOQUE || next == VerificationStatus.IMPOSSIBLE_A_VERIFIER)
                && reason.isEmpty()) {
            throw new IllegalArgumentException("Un motif est obligatoire pour rejeter, révoquer ou déclarer un dossier impossible à vérifier.");
        }
        VerificationStatus old = s.getVerificationStatus();
        s.setVerificationDecision(next);
        verificationEvents.save(new VerificationEvent(s, s.getUniversity(), email, old, next, r.source(), reason.isEmpty() ? null : reason));
        audit.record(email, "VERIFICATION_" + next.name(), "Student", id, old + " -> " + next + (reason.isEmpty() ? "" : " | " + reason));
        notifications.send(s.getUser().getEmail(), "Statut de vérification académique mis à jour : " + statusLabel(next) + ".");
        emails.send(s.getUser().getEmail(), "Campus Travail — Décision de vérification académique",
                "Nouveau statut : " + statusLabel(next) + (reason.isEmpty() ? "" : " — Motif : " + reason));
        return full(s);
    }

    @Transactional(readOnly = true)
    public List<VerificationEventDto> verificationHistory(String email, Long id) {
        var s = ownedByUniversity(email, id);
        return verificationEvents.findByStudent_IdOrderByDecidedAtDesc(s.getId()).stream()
                .map(e -> new VerificationEventDto(e.getId(), e.getOldStatus(), e.getNewStatus(),
                        e.getVerifierEmail(), e.getSource(), e.getReason(), e.getDecidedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public PublicVerificationDto publicVerify(String proofCode) {
        if (proofCode == null || proofCode.isBlank()) throw new NoSuchElementException("Preuve introuvable");
        Student s = students.findByVerificationProofCode(proofCode.trim()).orElseThrow();
        boolean verified = s.getVerificationStatus() == VerificationStatus.VERIFIE_PAR_UNIVERSITE;
        return new PublicVerificationDto(verified, s.getVerificationStatus(), s.getUniversity().getName(),
                s.getDiploma(), s.getSpecialty(), s.getGraduationYear(), verified ? s.getVerifiedAt() : null);
    }

    @Transactional(readOnly = true)
    public String exportUniversityCsv(String email) {
        if (universities.findByUser_EmailIgnoreCase(email).isEmpty()) {
            throw new IllegalArgumentException("Université introuvable");
        }
        var list = students.findByUniversity_User_EmailIgnoreCase(email);
        StringBuilder sb = new StringBuilder();
        sb.append("Matricule,Nom,Prénom,Diplôme,Spécialité,Niveau,Année,Moyenne,Statut vérification\r\n");
        for (Student s : list) {
            sb.append(csvCell(s.getMatricule())).append(',')
              .append(csvCell(s.getLastName())).append(',')
              .append(csvCell(s.getFirstName())).append(',')
              .append(csvCell(s.getDiploma())).append(',')
              .append(csvCell(s.getSpecialty())).append(',')
              .append(csvCell(s.getStudyLevel())).append(',')
              .append(csvCell(s.getGraduationYear() == null ? "" : String.valueOf(s.getGraduationYear()))).append(',')
              .append(csvCell(s.getAverage() == null ? "" : String.format(Locale.ROOT, "%.2f", s.getAverage()))).append(',')
              .append(csvCell(statusLabel(s.getVerificationStatus())))
              .append("\r\n");
        }
        return sb.toString();
    }

    /** Calcul déterministe côté serveur du taux de complétion du profil diplômé. */
    public static CompletionResult computeCompletion(Student s) {
        List<String> missing = new ArrayList<>();
        int total = 7;
        int done = 0;
        var p = s.getProfile();
        if (notBlank(s.getDiploma())) done++; else missing.add("diplome");
        if (notBlank(s.getSpecialty())) done++; else missing.add("specialite");
        if (p != null && notBlank(p.getBio())) done++; else missing.add("bio");
        if (p != null && notBlank(p.getSkills())) done++; else missing.add("competences");
        if (p != null && notBlank(p.getLanguages())) done++; else missing.add("langues");
        if (p != null && notBlank(p.getCity())) done++; else missing.add("ville");
        if (p != null && notBlank(p.getCvPath())) done++; else missing.add("cv");
        int pct = (int) Math.round((done * 100.0) / total);
        return new CompletionResult(pct, missing);
    }

    public record CompletionResult(int percent, List<String> missingFields) { }

    public StudentPublicDto publicDto(Student s) {
        var p = s.getProfile();
        return new StudentPublicDto(s.getId(), s.getFirstName() + " " + s.getLastName().substring(0, 1) + ".",
                s.getDiploma(), s.getSpecialty(), s.getStudyLevel(), split(p.getSkills()), split(p.getLanguages()),
                p.getCity(), p.getAvailability(), s.getVerificationStatus() == VerificationStatus.VERIFIE_PAR_UNIVERSITE, p.getBio());
    }

    public StudentFullDto full(Student s) {
        var p = s.getProfile();
        CompletionResult c = computeCompletion(s);
        String proof = s.getVerificationStatus() == VerificationStatus.VERIFIE_PAR_UNIVERSITE ? s.getVerificationProofCode() : null;
        return new StudentFullDto(s.getId(), s.getMatricule(), s.getFirstName(), s.getLastName(), s.getBirthDate(),
                s.getDiploma(), s.getSpecialty(), s.getStudyLevel(), s.getGraduationYear(), s.getAverage(),
                s.getVerificationStatus(), p.getBio(), split(p.getSkills()), split(p.getLanguages()),
                split(p.getExperiences()), p.getCity(), p.getAvailability(), p.isVisible(),
                c.percent(), c.missingFields(), proof);
    }

    /** Protection contre l'injection de formules CSV (Excel/Calc) et échappement RFC 4180. */
    static String csvCell(String raw) {
        String v = raw == null ? "" : raw;
        if (!v.isEmpty()) {
            char first = v.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                v = "'" + v;
            }
        }
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    private Student ownedByUniversity(String email, Long id) {
        var s = students.findById(id).orElseThrow();
        if (!s.getUniversity().getUser().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("Cette université ne possède pas ce dossier");
        }
        return s;
    }

    private static String statusLabel(VerificationStatus st) {
        return switch (st) {
            case NON_VERIFIE -> "Non vérifié";
            case EN_ATTENTE -> "En attente";
            case EN_COURS -> "En cours d'examen";
            case VERIFIE_PAR_UNIVERSITE -> "Vérifié";
            case REJETE -> "Rejeté";
            case REVOQUE -> "Révoqué";
            case IMPOSSIBLE_A_VERIFIER -> "Impossible à vérifier";
        };
    }

    private static boolean notBlank(String s) { return s != null && !s.isBlank(); }
    private static List<String> split(String s) {
        return s == null || s.isBlank() ? List.of() : Arrays.stream(s.split("[,;]")).map(String::trim).filter(x -> !x.isBlank()).toList();
    }
    private static String blank(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
