package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Offre publiée par une entreprise. Les offres fermées restent conservées. */
@Entity
@Table(name = "job_offer", indexes = {@Index(name = "idx_offer_specialite", columnList = "specialite_requise"), @Index(name = "idx_offer_statut", columnList = "status")})
public class JobOffer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "company_id", nullable = false) private Company company;
    @Column(nullable = false, length = 160) private String title;
    @Column(nullable = false, columnDefinition = "text") private String description;
    @Column(name = "specialite_requise", nullable = false, length = 150) private String requiredSpecialty;
    @Column(name = "competences_requises", nullable = false, columnDefinition = "text") private String requiredSkills;
    @Column(name = "niveau_requis", nullable = false, length = 80) private String requiredLevel;
    @Column(nullable = false, length = 100) private String city;
    @Enumerated(EnumType.STRING) @Column(name = "type_contrat", nullable = false, length = 20) private ContractType contractType;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 15) private OfferStatus status = OfferStatus.OUVERTE;
    @Column(name = "date_publication", nullable = false) private LocalDateTime publishedAt = LocalDateTime.now();

    protected JobOffer() { }
    public JobOffer(Company company, String title, String description, String requiredSpecialty, String requiredSkills,
                    String requiredLevel, String city, ContractType contractType) {
        this.company = company; this.title = title; this.description = description; this.requiredSpecialty = requiredSpecialty;
        this.requiredSkills = requiredSkills; this.requiredLevel = requiredLevel; this.city = city; this.contractType = contractType;
    }
    public Long getId() { return id; }
    public Company getCompany() { return company; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getRequiredSpecialty() { return requiredSpecialty; }
    public String getRequiredSkills() { return requiredSkills; }
    public String getRequiredLevel() { return requiredLevel; }
    public String getCity() { return city; }
    public ContractType getContractType() { return contractType; }
    public OfferStatus getStatus() { return status; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void close() { this.status = OfferStatus.FERMEE; }
    public void changeStatus(OfferStatus status) {
        if (this.status == OfferStatus.ARCHIVEE && status != OfferStatus.ARCHIVEE) {
            throw new IllegalArgumentException("Une offre archivée ne peut plus être réactivée.");
        }
        this.status = status;
    }
    public void update(String title,String description,String specialty,String skills,String level,String city,ContractType contractType) {
        this.title=title;this.description=description;this.requiredSpecialty=specialty;this.requiredSkills=skills;this.requiredLevel=level;this.city=city;this.contractType=contractType;
    }
}
