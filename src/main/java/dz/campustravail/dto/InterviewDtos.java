package dz.campustravail.dto;

import dz.campustravail.model.InterviewMode;
import dz.campustravail.model.InterviewStatus;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class InterviewDtos {
    private InterviewDtos() { }
    public record ProposalRequest(@NotNull @Future LocalDateTime meetingAt,@NotNull InterviewMode mode,@Size(max=500) String locationOrLink) { }
    public record InterviewView(Long id,Long applicationId,String candidateName,String offerTitle,LocalDateTime meetingAt,InterviewMode mode,String locationOrLink,InterviewStatus status,boolean candidateAccepted,String proposedBy,String notes) { }
}
