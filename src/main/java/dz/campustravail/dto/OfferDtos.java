package dz.campustravail.dto;

import dz.campustravail.model.ContractType;
import dz.campustravail.model.OfferStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public final class OfferDtos {
    private OfferDtos() { }

    public record OfferDto(Long id, Long companyId, String companyName, String sector, String title,
            String description, String requiredSpecialty, String requiredSkills, String requiredLevel,
            String city, ContractType contractType, OfferStatus status, LocalDateTime publishedAt) { }

    public record CreateOfferRequest(@NotBlank @Size(max = 160) String title,
            @NotBlank @Size(max = 5000) String description,
            @NotBlank @Size(max = 150) String requiredSpecialty,
            @NotBlank @Size(max = 1000) String requiredSkills,
            @NotBlank @Size(max = 80) String requiredLevel,
            @NotBlank @Size(max = 100) String city, @NotNull ContractType contractType) { }

    public record OfferStatusRequest(@NotNull OfferStatus status) { }

    public record PageResponse<T>(List<T> items, int page, int size, long totalElements, int totalPages) { }
}
