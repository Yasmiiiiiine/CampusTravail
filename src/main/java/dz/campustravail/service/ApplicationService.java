package dz.campustravail.service;

import dz.campustravail.dto.ApplicationDtos.*;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.util.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Règles de candidatures et transitions de recrutement. */
@Service public class ApplicationService {
    private final ApplicationRepository applications; private final StudentRepository students; private final JobOfferRepository offers; private final AuditService audit; private final NotificationService notifications; private final EmailNotificationService emails; private final InterviewRepository interviews;
    private static final List<ApplicationStatus> ACTIVE=List.of(ApplicationStatus.DRAFT,ApplicationStatus.APPLIED,ApplicationStatus.UNDER_REVIEW,ApplicationStatus.ADMITTED,ApplicationStatus.INTERVIEW_SCHEDULED,ApplicationStatus.INTERVIEW_DONE,ApplicationStatus.WAITLIST);
    public ApplicationService(ApplicationRepository a,StudentRepository s,JobOfferRepository o,AuditService audit,NotificationService n,EmailNotificationService e,InterviewRepository i){applications=a;students=s;offers=o;this.audit=audit;notifications=n;emails=e;interviews=i;}
    @Transactional public ApplicationDto saveDraft(String email,ApplyRequest r){return create(email,r,ApplicationStatus.DRAFT);}
    @Transactional public ApplicationDto submitDraft(String email,Long id){Application a=studentApplication(email,id);if(a.getStatus()!=ApplicationStatus.DRAFT)throw new IllegalArgumentException("Seul un brouillon peut être soumis.");if(a.getJobOffer().getStatus()!=OfferStatus.OUVERTE||a.getStudent().getProfile().getAvailability()!=Availability.DISPONIBLE)throw new IllegalArgumentException("L'offre est fermée ou le profil n'est plus disponible.");transition(a,ApplicationStatus.APPLIED,email,"Dossier de candidature soumis.");audit.record(email,"SUBMIT_APPLICATION","Application",id,"Brouillon soumis");notifyStudent(a,"Votre candidature a été soumise.");return dto(a);}
    @Transactional public ApplicationDto apply(String email,ApplyRequest r){ApplicationDto result=create(email,r,ApplicationStatus.APPLIED);return result;}
    private ApplicationDto create(String email,ApplyRequest r,ApplicationStatus initial){
        Student s=students.findByUser_EmailIgnoreCase(email).orElseThrow();JobOffer o=offers.findById(r.offerId()).orElseThrow();
        if(o.getStatus()!=OfferStatus.OUVERTE)throw new IllegalArgumentException("Cette offre est fermée.");
        if(s.getProfile().getAvailability()!=Availability.DISPONIBLE)throw new IllegalArgumentException("Seuls les profils disponibles peuvent candidater.");
        if(applications.existsByStudent_IdAndJobOffer_Id(s.getId(),o.getId()))throw new IllegalArgumentException("Une candidature existe déjà pour cette offre.");
        if(applications.countByStudent_IdAndStatusIn(s.getId(),ACTIVE)>=5)throw new IllegalArgumentException("Vous avez déjà 5 candidatures actives. Clôturez-en une avant d'en ajouter une autre.");
        Application a=applications.save(new Application(s,o,initial));a.addHistory(null,initial,email,initial==ApplicationStatus.DRAFT?"Brouillon créé.":"Candidature soumise.");
        audit.record(email,initial==ApplicationStatus.DRAFT?"SAVE_DRAFT":"APPLY","Application",a.getId(),o.getTitle());
        if(initial==ApplicationStatus.APPLIED){notifications.send(o.getCompany().getUser().getEmail(),"Une nouvelle candidature a été reçue.");emails.send(o.getCompany().getUser().getEmail(),"Campus Travail — Nouvelle candidature","Une nouvelle candidature a été reçue pour : "+o.getTitle());}return dto(a);
    }
    @Transactional(readOnly=true) public List<ApplicationDto> studentApplications(String email){return applications.findByStudent_User_EmailIgnoreCaseOrderByUpdatedAtDesc(email).stream().map(a->dto(a,false)).toList();}
    @Transactional(readOnly=true) public List<ApplicationDto> companyApplications(String email){return applications.findByJobOffer_Company_User_EmailIgnoreCaseOrderByUpdatedAtDesc(email).stream().map(this::dto).toList();}
    @Transactional public ApplicationDto updateStatus(String email,Long id,StatusRequest r){
        Application a=companyApplication(email,id);ApplicationStatus old=a.getStatus(),next=r.status();if(old==ApplicationStatus.DRAFT)throw new IllegalArgumentException("L'entreprise ne peut pas modifier un brouillon non soumis.");
        if(!allowed(old,next))throw new IllegalArgumentException("Transition interdite : "+label(old)+" → "+label(next)+". L'entretien se planifie uniquement après admission, puis le recrutement après l'entretien réalisé.");
        if(next==ApplicationStatus.REJECTED&&(old==ApplicationStatus.ADMITTED||old==ApplicationStatus.INTERVIEW_SCHEDULED))interviews.findByApplication_Id(id).ifPresent(Interview::cancel);
        transition(a,next,email,r.comment());audit.record(email,"CHANGE_APPLICATION_STATUS","Application",id,old+" -> "+next);
        notifyStudent(a,"Le statut de votre candidature est maintenant : "+label(next)+".");
        if(next==ApplicationStatus.EMPLOYED)closeOtherActiveApplications(a,email);
        return dto(a);
    }
    @Transactional public ApplicationDto withdraw(String email,Long id){Application a=studentApplication(email,id);if(!ACTIVE.contains(a.getStatus()))throw new IllegalArgumentException("Cette candidature est déjà clôturée.");if(a.getStatus()==ApplicationStatus.ADMITTED||a.getStatus()==ApplicationStatus.INTERVIEW_SCHEDULED)interviews.findByApplication_Id(id).ifPresent(Interview::cancel);transition(a,ApplicationStatus.WITHDRAWN,email,"Retrait demandé par le candidat.");audit.record(email,"WITHDRAW_APPLICATION","Application",id,"Retrait par le candidat");return dto(a);}
    private void closeOtherActiveApplications(Application hired,String actor){
        Student student=hired.getStudent();student.getProfile().setAvailability(Availability.EMPLOYE);student.getProfile().update(student.getProfile().getBio(),student.getProfile().getSkills(),student.getProfile().getLanguages(),student.getProfile().getExperiences(),student.getProfile().getCity(),false);
        for(Application other:applications.findByStudent_IdAndIdNotAndStatusIn(student.getId(),hired.getId(),ACTIVE)){
            if(other.getStatus()==ApplicationStatus.ADMITTED||other.getStatus()==ApplicationStatus.INTERVIEW_SCHEDULED)interviews.findByApplication_Id(other.getId()).ifPresent(Interview::cancel);
            ApplicationStatus old=other.getStatus();transition(other,ApplicationStatus.WITHDRAWN,actor,"Clôture automatique après recrutement sur une autre offre.");notifyStudent(other,"Cette candidature a été clôturée car vous avez été recruté(e).");
            audit.record(actor,"AUTO_CLOSE_APPLICATION","Application",other.getId(),old+" -> WITHDRAWN après recrutement");
        }
    }
    public static boolean allowed(ApplicationStatus old,ApplicationStatus next){
        if(old==null||next==null||old==ApplicationStatus.EMPLOYED||old==ApplicationStatus.REJECTED||old==ApplicationStatus.WITHDRAWN)return false;
        if(next==ApplicationStatus.WITHDRAWN)return false; // retrait réservé au candidat
        return switch(old){
            case DRAFT -> next==ApplicationStatus.APPLIED;
            case APPLIED -> next==ApplicationStatus.UNDER_REVIEW||next==ApplicationStatus.WAITLIST||next==ApplicationStatus.REJECTED;
            case UNDER_REVIEW -> next==ApplicationStatus.ADMITTED||next==ApplicationStatus.WAITLIST||next==ApplicationStatus.REJECTED;
            case ADMITTED -> next==ApplicationStatus.REJECTED;
            case INTERVIEW_SCHEDULED -> next==ApplicationStatus.REJECTED;
            case INTERVIEW_DONE -> next==ApplicationStatus.EMPLOYED||next==ApplicationStatus.REJECTED;
            case WAITLIST -> next==ApplicationStatus.UNDER_REVIEW||next==ApplicationStatus.REJECTED;
            default -> false;
        };
    }
    private void transition(Application a,ApplicationStatus next,String author,String comment){ApplicationStatus old=a.getStatus();a.changeStatus(next,comment);a.addHistory(old,next,author,comment);}
    private Application studentApplication(String email,Long id){Application a=applications.findById(id).orElseThrow();if(!a.getStudent().getUser().getEmail().equalsIgnoreCase(email))throw new AccessDeniedException("Cette candidature n'appartient pas à votre compte.");return a;}
    private Application companyApplication(String email,Long id){return applications.findByIdAndJobOffer_Company_User_EmailIgnoreCase(id,email).orElseThrow(()->new AccessDeniedException("Candidature non autorisée pour cette entreprise."));}
    private void notifyStudent(Application a,String message){notifications.send(a.getStudent().getUser().getEmail(),message);}
    private static String label(ApplicationStatus s){return switch(s){case DRAFT->"Brouillon";case APPLIED->"Soumise";case UNDER_REVIEW->"En examen";case ADMITTED->"Admis";case INTERVIEW_SCHEDULED->"Entretien planifié";case INTERVIEW_DONE->"Entretien réalisé";case EMPLOYED->"Recruté";case WAITLIST->"Liste d'attente";case REJECTED->"Refusée";case WITHDRAWN->"Retirée";};}
    private ApplicationDto dto(Application a){return dto(a,true);}
    private ApplicationDto dto(Application a,boolean includeInternalNote){var s=a.getStudent();var o=a.getJobOffer();return new ApplicationDto(a.getId(),s.getId(),s.getFirstName()+" "+s.getLastName().substring(0,1)+".",o.getId(),o.getTitle(),o.getCompany().getName(),a.getStatus(),a.getAppliedAt(),a.getUpdatedAt(),includeInternalNote?a.getRecruiterNote():null,a.getHistory().stream().map(h->new HistoryItem(h.getOldStatus(),h.getNewStatus(),h.getChangedAt(),h.getAuthorEmail(),h.getComment())).toList());}
}
