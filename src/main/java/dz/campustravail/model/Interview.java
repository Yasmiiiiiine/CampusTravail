package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Convocation liée à une candidature admise. */
@Entity @Table(name="interview", indexes=@Index(name="idx_interview_date",columnList="date_heure"))
public class Interview {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @OneToOne(optional=false,fetch=FetchType.LAZY) @JoinColumn(name="application_id",nullable=false,unique=true) private Application application;
    @Column(name="date_heure",nullable=false) private LocalDateTime meetingAt;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private InterviewMode mode;
    @Column(name="lieu_ou_lien",length=500) private String locationOrLink;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private InterviewStatus status=InterviewStatus.PROPOSE;
    @Column(name="candidat_a_accepte",nullable=false) private boolean candidateAccepted;
    @Column(name="propose_par",nullable=false,length=180) private String proposedBy;
    @Column(columnDefinition="text") private String notes;
    protected Interview() { }
    public Interview(Application application,LocalDateTime meetingAt,InterviewMode mode,String locationOrLink,String proposedBy,boolean candidateAccepted){this.application=application;this.meetingAt=meetingAt;this.mode=mode;this.locationOrLink=locationOrLink;this.proposedBy=proposedBy;this.candidateAccepted=candidateAccepted;}
    public Long getId(){return id;} public Application getApplication(){return application;} public LocalDateTime getMeetingAt(){return meetingAt;} public InterviewMode getMode(){return mode;} public String getLocationOrLink(){return locationOrLink;} public InterviewStatus getStatus(){return status;} public boolean isCandidateAccepted(){return candidateAccepted;} public String getProposedBy(){return proposedBy;} public String getNotes(){return notes;}
    public void propose(LocalDateTime at,InterviewMode mode,String place,String author){this.meetingAt=at;this.mode=mode;this.locationOrLink=place;this.proposedBy=author;this.candidateAccepted=author.equalsIgnoreCase(application.getStudent().getUser().getEmail());this.status=InterviewStatus.PROPOSE;}
    public void accept(){this.candidateAccepted=true;}
    public void confirm(){if(!candidateAccepted)throw new IllegalStateException("Le candidat doit accepter ou proposer un créneau avant confirmation.");this.status=InterviewStatus.CONFIRME;}
    public void finish(){this.status=InterviewStatus.TERMINE;}
    public void cancel(){this.status=InterviewStatus.ANNULE;}
}
