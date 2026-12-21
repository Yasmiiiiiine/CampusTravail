package dz.campustravail.dto;

import dz.campustravail.model.UserRole;
import jakarta.validation.constraints.*;

public final class AuthDtos {
    private AuthDtos() { }

    public record CurrentUser(String email, UserRole role) { }
    public record AccountView(Long id, String email, UserRole role, boolean active) { }
    public record UniversityPublicView(Long id, String name, String city, String code) { }

    public record RegisterRequest(
            @NotNull UserRole role,
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(min = 10, max = 128) String password,
            // Champs diplômé (requis si role == STUDENT)
            @Size(max = 80) String firstName,
            @Size(max = 80) String lastName,
            @Size(max = 40) String matricule,
            @Size(max = 30) String universityCode,
            @Size(max = 150) String diploma,
            @Size(max = 150) String specialty,
            @Size(max = 80) String studyLevel,
            @Min(1950) @Max(2100) Integer graduationYear,
            // Champs entreprise (requis si role == COMPANY)
            @Size(max = 160) String companyName,
            @Size(max = 120) String sector,
            @Size(max = 100) String city,
            @Size(max = 3000) String description,
            // Consentement explicite au traitement des données
            @NotNull Boolean acceptDataProcessing
    ) { }

    public record RegisterResponse(Long userId, String email, UserRole role, String status, String message) { }
}
