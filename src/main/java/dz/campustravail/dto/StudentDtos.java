package dz.campustravail.dto;

import dz.campustravail.model.Availability;
import dz.campustravail.model.VerificationStatus;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** Vues minimales envoyées au navigateur. Elles évitent de sérialiser les entités JPA. */
public final class StudentDtos {
    private StudentDtos() { }

    /** L'entreprise voit une identité réduite et aucun numéro, date de naissance ou relevé. */
    public record StudentPublicDto(Long id, String displayName, String diploma, String specialty,
            String studyLevel, List<String> skills, List<String> languages, String city,
            Availability availability, boolean verified, String bio) { }

    /** Vue complète réservée au propriétaire du compte et à son université. */
    public record StudentFullDto(Long id, String matricule, String firstName, String lastName,
            LocalDate birthDate, String diploma, String specialty, String studyLevel,
            Integer graduationYear, Double average, VerificationStatus verificationStatus,
            String bio, List<String> skills, List<String> languages, List<String> experiences,
            String city, Availability availability, boolean profileVisible,
            int completionPercent, List<String> missingFields, String verificationProofCode) { }

    /** Seules les informations professionnelles peuvent être modifiées par l'étudiant. */
    public record ProfileUpdateRequest(@Size(max = 2000) String bio,
            @Size(max = 1000) String skills, @Size(max = 500) String languages,
            @Size(max = 4000) String experiences, @Size(max = 100) String city,
            @NotNull Boolean profileVisible, Availability availability) { }

    /** L'université est la seule à pouvoir envoyer cette mise à jour académique. */
    public record AcademicUpdateRequest(@NotBlank @Size(max = 150) String diploma,
            @NotBlank @Size(max = 150) String specialty, @NotBlank @Size(max = 80) String studyLevel,
            @Min(1950) @Max(2100) Integer graduationYear, @DecimalMin("0.0") @DecimalMax("20.0") Double average,
            @NotNull VerificationStatus verificationStatus) { }

    /** Décision formelle de vérification académique (validation, rejet, révocation...). */
    public record VerificationDecisionRequest(
            @NotNull VerificationStatus status,
            @Size(max = 2000) String reason,
            @Size(max = 30) String source
    ) { }

    /** Entrée d'audit de vérification. */
    public record VerificationEventDto(Long id, VerificationStatus oldStatus, VerificationStatus newStatus,
            String verifierEmail, String source, String reason, LocalDateTime decidedAt) { }

    /** Réponse minimale pour vérification publique par QR code (aucune donnée personnelle sensible). */
    public record PublicVerificationDto(boolean verified, VerificationStatus status,
            String universityName, String diploma, String specialty,
            Integer graduationYear, LocalDateTime verifiedAt) { }
}
