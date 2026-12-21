package dz.campustravail.service;

import dz.campustravail.dto.InterviewDtos.*;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Convocation en entretien (uniquement après admission) avec détection de conflits horaires (±59 min). */
@Service
public class InterviewService {
    private static final long CONFLICT_MINUTES = 59L;

    private final ApplicationRepository applications;
    private final InterviewRepository interviews;
    private final NotificationService notifications;
    private final EmailNotificationService emails;
    private final AuditService audit;

    public InterviewService(ApplicationRepository a, InterviewRepository i, NotificationService n,
                            EmailNotificationService emails, AuditService audit) {
        applications = a;
        interviews = i;
        notifications = n;
        this.emails = emails;
        this.audit = audit;
    }

    @Transactional
    public InterviewView companyPropose(String email, Long appId, ProposalRequest r) {
        Application a = companyApplication(email, appId);
        requireAdmitted(a);
        checkNoConflict(a, r.meetingAt(), appId);
        Interview i = interviews.findByApplication_Id(appId).orElse(null);
        if (i == null) {
            i = interviews.save(new Interview(a, r.meetingAt(), r.mode(), r.locationOrLink(), email, false));
        } else {
            i.propose(r.meetingAt(), r.mode(), r.locationOrLink(), email);
        }
        String studentEmail = a.getStudent().getUser().getEmail();
        notifications.send(studentEmail, "L'entreprise propose un créneau d'entretien après votre admission.");
        emails.send(studentEmail, "Campus Travail — Proposition d’entretien", "Un créneau d’entretien vous a été proposé.");
        audit.record(email, "PROPOSE_INTERVIEW", "Interview", i.getId(), "Créneau proposé après admission");
        return view(i);
    }

    @Transactional
    public InterviewView studentPropose(String email, Long appId, ProposalRequest r) {
        Application a = applications.findById(appId).orElseThrow();
        if (!a.getStudent().getUser().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("Candidature non autorisée");
        }
        requireAdmitted(a);
        checkNoConflict(a, r.meetingAt(), appId);
        Interview i = interviews.findByApplication_Id(appId).orElse(null);
        if (i == null) {
            i = interviews.save(new Interview(a, r.meetingAt(), r.mode(), r.locationOrLink(), email, true));
        } else {
            i.propose(r.meetingAt(), r.mode(), r.locationOrLink(), email);
        }
        String companyEmail = a.getJobOffer().getCompany().getUser().getEmail();
        notifications.send(companyEmail, "Le candidat propose un créneau d'entretien.");
        emails.send(companyEmail, "Campus Travail — Créneau proposé par le candidat", "Un candidat a proposé un créneau d’entretien.");
        audit.record(email, "STUDENT_PROPOSE_INTERVIEW", "Interview", i.getId(), "Créneau proposé par le candidat");
        return view(i);
    }

    @Transactional
    public InterviewView accept(String email, Long id) {
        Interview i = studentInterview(email, id);
        if (i.getStatus() != InterviewStatus.PROPOSE) {
            throw new IllegalArgumentException("Aucun créneau proposé à accepter.");
        }
        i.accept();
        notifications.send(i.getApplication().getJobOffer().getCompany().getUser().getEmail(),
                "Le candidat accepte le créneau proposé; vous pouvez le confirmer.");
        return view(i);
    }

    @Transactional
    public InterviewView confirm(String email, Long id) {
        Interview i = companyInterview(email, id);
        Application a = i.getApplication();
        requireAdmitted(a);
        if (i.getStatus() != InterviewStatus.PROPOSE) {
            throw new IllegalArgumentException("Ce créneau n'est plus en attente.");
        }
        checkNoConflict(a, i.getMeetingAt(), a.getId());
        i.confirm();
        transition(a, ApplicationStatus.INTERVIEW_SCHEDULED, email, "Entretien confirmé par l'entreprise après admission.");
        String studentEmail = a.getStudent().getUser().getEmail();
        notifications.send(studentEmail, "Votre entretien est confirmé.");
        emails.send(studentEmail, "Campus Travail — Entretien confirmé", "Votre entretien est confirmé.");
        audit.record(email, "CONFIRM_INTERVIEW", "Interview", id, "Entretien planifié");
        return view(i);
    }

    @Transactional
    public InterviewView finish(String email, Long id) {
        Interview i = companyInterview(email, id);
        if (i.getStatus() != InterviewStatus.CONFIRME) {
            throw new IllegalArgumentException("L'entretien doit être confirmé avant d'être marqué comme réalisé.");
        }
        i.finish();
        transition(i.getApplication(), ApplicationStatus.INTERVIEW_DONE, email, "Entretien réalisé.");
        notifications.send(i.getApplication().getStudent().getUser().getEmail(), "Votre entretien est marqué comme réalisé.");
        return view(i);
    }

    @Transactional(readOnly = true)
    public List<InterviewView> companyAgenda(String email) {
        return interviews.findByApplication_JobOffer_Company_User_EmailIgnoreCaseOrderByMeetingAtAsc(email).stream()
                .map(this::view).toList();
    }

    @Transactional(readOnly = true)
    public List<InterviewView> studentAgenda(String email) {
        return interviews.findByApplication_Student_User_EmailIgnoreCaseOrderByMeetingAtAsc(email).stream()
                .map(this::view).toList();
    }

    private void checkNoConflict(Application current, LocalDateTime target, Long excludedAppId) {
        if (target == null) return;
        String companyEmail = current.getJobOffer().getCompany().getUser().getEmail();
        for (Interview existing : interviews.findByApplication_JobOffer_Company_User_EmailIgnoreCaseOrderByMeetingAtAsc(companyEmail)) {
            if (!existing.getApplication().getId().equals(excludedAppId) && overlaps(existing.getMeetingAt(), target, existing.getStatus())) {
                throw new IllegalStateException("CONFLICT:Ce créneau chevauche un autre entretien déjà planifié pour votre entreprise.");
            }
        }
        String studentEmail = current.getStudent().getUser().getEmail();
        for (Interview existing : interviews.findByApplication_Student_User_EmailIgnoreCaseOrderByMeetingAtAsc(studentEmail)) {
            if (!existing.getApplication().getId().equals(excludedAppId) && overlaps(existing.getMeetingAt(), target, existing.getStatus())) {
                throw new IllegalStateException("CONFLICT:Ce créneau chevauche un autre entretien du candidat.");
            }
        }
    }

    static boolean overlaps(LocalDateTime a, LocalDateTime b, InterviewStatus st) {
        if (a == null || b == null || st == InterviewStatus.ANNULE || st == InterviewStatus.TERMINE) return false;
        return Math.abs(Duration.between(a, b).toMinutes()) <= CONFLICT_MINUTES;
    }

    private Application companyApplication(String email, Long id) {
        return applications.findByIdAndJobOffer_Company_User_EmailIgnoreCase(id, email)
                .orElseThrow(() -> new AccessDeniedException("Candidature non autorisée"));
    }

    private Interview studentInterview(String email, Long id) {
        Interview i = interviews.findById(id).orElseThrow();
        if (!i.getApplication().getStudent().getUser().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("Entretien non autorisé");
        }
        return i;
    }

    private Interview companyInterview(String email, Long id) {
        Interview i = interviews.findById(id).orElseThrow();
        if (!i.getApplication().getJobOffer().getCompany().getUser().getEmail().equalsIgnoreCase(email)) {
            throw new AccessDeniedException("Entretien non autorisé");
        }
        return i;
    }

    private void requireAdmitted(Application a) {
        if (a.getStatus() != ApplicationStatus.ADMITTED) {
            throw new IllegalArgumentException("Un entretien ne peut être proposé ou planifié qu'après l'admission (statut ADMITTED).");
        }
    }

    private void transition(Application a, ApplicationStatus next, String author, String comment) {
        ApplicationStatus old = a.getStatus();
        a.changeStatus(next, comment);
        a.addHistory(old, next, author, comment);
    }

    private InterviewView view(Interview i) {
        Application a = i.getApplication();
        String candidate = a.getStudent().getFirstName() + " " + a.getStudent().getLastName().substring(0, 1) + ".";
        return new InterviewView(i.getId(), a.getId(), candidate, a.getJobOffer().getTitle(),
                i.getMeetingAt(), i.getMode(), i.getLocationOrLink(), i.getStatus(),
                i.isCandidateAccepted(), i.getProposedBy(), i.getNotes());
    }
}
