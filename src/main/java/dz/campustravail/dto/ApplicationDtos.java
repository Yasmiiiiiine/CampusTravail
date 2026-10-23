package dz.campustravail.dto;

import dz.campustravail.model.ApplicationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public final class ApplicationDtos {
    private ApplicationDtos() { }
    public record ApplyRequest(@NotNull Long offerId) { }
    public record StatusRequest(@NotNull ApplicationStatus status, @Size(max = 2000) String comment) { }
    public record HistoryItem(ApplicationStatus oldStatus, ApplicationStatus newStatus,
            LocalDateTime changedAt, String authorEmail, String comment) { }
    public record ApplicationDto(Long id, Long studentId, String candidateName, Long offerId,
            String offerTitle, String companyName, ApplicationStatus status, LocalDateTime appliedAt,
            LocalDateTime updatedAt, String recruiterNote, List<HistoryItem> history) { }
}
