package dz.campustravail.service;

import dz.campustravail.dto.OfferDtos.*;
import dz.campustravail.dto.CompanyDtos.CompanyView;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OfferService {
    private final JobOfferRepository offers; private final CompanyRepository companies; private final AuditService audit;
    public OfferService(JobOfferRepository offers,CompanyRepository companies,AuditService audit){this.offers=offers;this.companies=companies;this.audit=audit;}
    @Transactional(readOnly=true) public List<OfferDto> open(){return offers.findByStatusOrderByPublishedAtDesc(OfferStatus.OUVERTE).stream().map(this::dto).toList();}
    @Transactional(readOnly=true) public List<OfferDto> mine(String email){return offers.findByCompany_User_EmailIgnoreCaseOrderByPublishedAtDesc(email).stream().map(this::dto).toList();}
    @Transactional public OfferDto create(String email,CreateOfferRequest r){var c=companies.findByUser_EmailIgnoreCase(email).orElseThrow();var o=offers.save(new JobOffer(c,r.title(),r.description(),r.requiredSpecialty(),r.requiredSkills(),r.requiredLevel(),r.city(),r.contractType()));audit.record(email,"CREATE_OFFER","JobOffer",o.getId(),o.getTitle());return dto(o);}
    @Transactional public OfferDto update(String email,Long id,CreateOfferRequest r){var o=offers.findByIdAndCompany_User_EmailIgnoreCase(id,email).orElseThrow(()->new AccessDeniedException("Offre absente ou non détenue par ce compte"));if(o.getStatus()!=OfferStatus.OUVERTE)throw new IllegalArgumentException("Une offre fermée ne peut plus être modifiée.");o.update(r.title(),r.description(),r.requiredSpecialty(),r.requiredSkills(),r.requiredLevel(),r.city(),r.contractType());audit.record(email,"UPDATE_OFFER","JobOffer",id,o.getTitle());return dto(o);}
    @Transactional(readOnly=true) public CompanyView companyProfile(String email){var c=companies.findByUser_EmailIgnoreCase(email).orElseThrow();return new CompanyView(c.getId(),c.getName(),c.getSector(),c.getCity(),c.getDescription());}
    @Transactional public CompanyView updateCompanyProfile(String email,dz.campustravail.dto.CompanyDtos.CompanyUpdateRequest r){var c=companies.findByUser_EmailIgnoreCase(email).orElseThrow();c.update(r.name(),r.sector(),r.city(),r.description());audit.record(email,"UPDATE_COMPANY_PROFILE","Company",c.getId(),"Profil entreprise modifié");return new CompanyView(c.getId(),c.getName(),c.getSector(),c.getCity(),c.getDescription());}
    @Transactional public void close(String email,Long id){var o=offers.findByIdAndCompany_User_EmailIgnoreCase(id,email).orElseThrow(()->new AccessDeniedException("Offre absente ou non détenue par ce compte"));o.close();audit.record(email,"CLOSE_OFFER","JobOffer",id,o.getTitle());}
    private OfferDto dto(JobOffer o){var c=o.getCompany();return new OfferDto(o.getId(),c.getId(),c.getName(),c.getSector(),o.getTitle(),o.getDescription(),o.getRequiredSpecialty(),o.getRequiredSkills(),o.getRequiredLevel(),o.getCity(),o.getContractType(),o.getStatus(),o.getPublishedAt());}
}
