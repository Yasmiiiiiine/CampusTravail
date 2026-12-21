package dz.campustravail.service;

import dz.campustravail.dto.AuthDtos.*;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.util.Locale;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Gestion de l'inscription réelle (STUDENT ou COMPANY uniquement) et du cycle de vie du compte. */
@Service
public class AuthService {
    private final AppUserRepository users;
    private final UniversityRepository universities;
    private final StudentRepository students;
    private final CompanyRepository companies;
    private final PasswordEncoder encoder;
    private final AuditService audit;
    private final NotificationService notifications;

    public AuthService(AppUserRepository users, UniversityRepository universities,
                       StudentRepository students, CompanyRepository companies,
                       PasswordEncoder encoder, AuditService audit, NotificationService notifications) {
        this.users = users;
        this.universities = universities;
        this.students = students;
        this.companies = companies;
        this.encoder = encoder;
        this.audit = audit;
        this.notifications = notifications;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest r) {
        if (!Boolean.TRUE.equals(r.acceptDataProcessing())) {
            throw new IllegalArgumentException("Le consentement au traitement des données est obligatoire.");
        }
        if (r.role() != UserRole.STUDENT && r.role() != UserRole.COMPANY) {
            throw new IllegalArgumentException("Seuls les comptes Diplômé ou Entreprise peuvent être créés.");
        }
        String email = r.email().trim().toLowerCase(Locale.ROOT);
        if (users.findByEmailIgnoreCase(email).isPresent()) {
            throw new IllegalStateException("CONFLICT:Un compte existe déjà avec cette adresse e-mail.");
        }
        String hash = encoder.encode(r.password());

        if (r.role() == UserRole.STUDENT) {
            requireNotBlank(r.firstName(), "Le prénom est obligatoire.");
            requireNotBlank(r.lastName(), "Le nom est obligatoire.");
            requireNotBlank(r.matricule(), "Le matricule est obligatoire.");
            requireNotBlank(r.universityCode(), "L’établissement est obligatoire.");
            requireNotBlank(r.diploma(), "Le diplôme est obligatoire.");
            requireNotBlank(r.specialty(), "La spécialité est obligatoire.");
            requireNotBlank(r.studyLevel(), "Le niveau d’études est obligatoire.");

            if (students.existsByMatriculeIgnoreCase(r.matricule().trim())) {
                throw new IllegalStateException("CONFLICT:Ce matricule est déjà rattaché à un compte.");
            }
            University uni = universities.findByCodeIgnoreCase(r.universityCode().trim())
                    .orElseThrow(() -> new IllegalArgumentException("Établissement universitaire introuvable."));

            AppUser user = users.save(new AppUser(email, hash, UserRole.STUDENT));
            Student s = new Student(
                    uni, user, r.matricule().trim(), r.lastName().trim(), r.firstName().trim(),
                    null, r.diploma().trim(), r.specialty().trim(), r.studyLevel().trim(),
                    r.graduationYear(), null, VerificationStatus.EN_ATTENTE
            );
            s.setProfile(new StudentProfile(s, "", "", "", "", blankOr(r.city(), uni.getCity()), Availability.DISPONIBLE, true));
            students.save(s);

            notifications.send(uni.getUser().getEmail(),
                    "Nouveau dossier diplômé en attente de vérification (" + r.firstName().trim() + " " + r.lastName().trim() + ").");
            audit.record(email, "REGISTER_STUDENT", "Student", s.getId(), "Inscription en attente de vérification par " + uni.getCode());
            return new RegisterResponse(user.getId(), email, UserRole.STUDENT, "EN_ATTENTE",
                    "Compte créé. Votre dossier est en attente de vérification par votre université.");
        }

        requireNotBlank(r.companyName(), "La raison sociale est obligatoire.");
        requireNotBlank(r.sector(), "Le secteur d’activité est obligatoire.");
        requireNotBlank(r.city(), "La ville est obligatoire.");

        AppUser user = users.save(new AppUser(email, hash, UserRole.COMPANY));
        Company c = companies.save(new Company(
                r.companyName().trim(), r.sector().trim(), r.city().trim(),
                r.description() == null ? "" : r.description().trim(), user
        ));
        audit.record(email, "REGISTER_COMPANY", "Company", c.getId(), "Inscription entreprise");
        return new RegisterResponse(user.getId(), email, UserRole.COMPANY, "ACTIVE",
                "Compte entreprise créé avec succès.");
    }

    @Transactional
    public void deactivateOwnAccount(String email) {
        AppUser u = users.findByEmailIgnoreCase(email).orElseThrow();
        u.setActive(false);
        students.findByUser_EmailIgnoreCase(email).ifPresent(s -> {
            if (s.getProfile() != null) {
                s.getProfile().update(s.getProfile().getBio(), s.getProfile().getSkills(),
                        s.getProfile().getLanguages(), s.getProfile().getExperiences(),
                        s.getProfile().getCity(), false);
            }
        });
        audit.record(email, "DEACTIVATE_ACCOUNT", "AppUser", u.getId(), "Désactivation demandée par l'utilisateur");
    }

    private static void requireNotBlank(String v, String msg) {
        if (v == null || v.isBlank()) throw new IllegalArgumentException(msg);
    }

    private static String blankOr(String v, String fallback) {
        return (v == null || v.isBlank()) ? fallback : v.trim();
    }
}
