package dz.campustravail.service;

import dz.campustravail.dto.CompanyDtos.CompanyView;
import dz.campustravail.dto.OfferDtos.*;
import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OfferService {
    private static final int MAX_PAGE_SIZE = 50;

    private final JobOfferRepository offers;
    private final CompanyRepository companies;
    private final AuditService audit;

    public OfferService(JobOfferRepository offers, CompanyRepository companies, AuditService audit) {
        this.offers = offers;
        this.companies = companies;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<OfferDto> open() {
        return offers.findByStatusOrderByPublishedAtDesc(OfferStatus.OUVERTE).stream().map(this::dto).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<OfferDto> searchOpen(String q, String city, String specialty, String level,
                                             ContractType contractType, int page, int size, String sort) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(MAX_PAGE_SIZE, Math.max(1, size));
        Sort s = "title_asc".equalsIgnoreCase(sort)
                ? Sort.by(Sort.Direction.ASC, "title")
                : Sort.by(Sort.Direction.DESC, "publishedAt");
        Pageable pageable = PageRequest.of(safePage, safeSize, s);
        Page<JobOffer> res = offers.searchOpen(OfferStatus.OUVERTE, blank(q), blank(city),
                blank(specialty), blank(level), contractType, pageable);
        return new PageResponse<>(res.getContent().stream().map(this::dto).toList(),
                res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    @Transactional(readOnly = true)
    public OfferDto getOpenById(Long id) {
        JobOffer o = offers.findById(id).orElseThrow();
        if (o.getStatus() == OfferStatus.ARCHIVEE) {
            throw new java.util.NoSuchElementException("Offre introuvable.");
        }
        return dto(o);
    }

    @Transactional(readOnly = true)
    public List<OfferDto> mine(String email) {
        return offers.findByCompany_User_EmailIgnoreCaseOrderByPublishedAtDesc(email).stream().map(this::dto).toList();
    }

    @Transactional
    public OfferDto create(String email, CreateOfferRequest r) {
        var c = companies.findByUser_EmailIgnoreCase(email).orElseThrow();
        var o = offers.save(new JobOffer(c, r.title(), r.description(), r.requiredSpecialty(),
                r.requiredSkills(), r.requiredLevel(), r.city(), r.contractType()));
        audit.record(email, "CREATE_OFFER", "JobOffer", o.getId(), o.getTitle());
        return dto(o);
    }

    @Transactional
    public OfferDto update(String email, Long id, CreateOfferRequest r) {
        var o = owned(email, id);
        if (o.getStatus() == OfferStatus.FERMEE || o.getStatus() == OfferStatus.ARCHIVEE) {
            throw new IllegalArgumentException("Une offre fermée ou archivée ne peut plus être modifiée.");
        }
        o.update(r.title(), r.description(), r.requiredSpecialty(), r.requiredSkills(), r.requiredLevel(), r.city(), r.contractType());
        audit.record(email, "UPDATE_OFFER", "JobOffer", id, o.getTitle());
        return dto(o);
    }

    @Transactional
    public OfferDto changeStatus(String email, Long id, OfferStatus next) {
        var o = owned(email, id);
        OfferStatus old = o.getStatus();
        o.changeStatus(next);
        audit.record(email, "CHANGE_OFFER_STATUS", "JobOffer", id, old + " -> " + next);
        return dto(o);
    }

    @Transactional(readOnly = true)
    public CompanyView companyProfile(String email) {
        var c = companies.findByUser_EmailIgnoreCase(email).orElseThrow();
        return new CompanyView(c.getId(), c.getName(), c.getSector(), c.getCity(), c.getDescription());
    }

    @Transactional
    public CompanyView updateCompanyProfile(String email, dz.campustravail.dto.CompanyDtos.CompanyUpdateRequest r) {
        var c = companies.findByUser_EmailIgnoreCase(email).orElseThrow();
        c.update(r.name(), r.sector(), r.city(), r.description());
        audit.record(email, "UPDATE_COMPANY_PROFILE", "Company", c.getId(), "Profil entreprise modifié");
        return new CompanyView(c.getId(), c.getName(), c.getSector(), c.getCity(), c.getDescription());
    }

    @Transactional
    public void close(String email, Long id) {
        var o = owned(email, id);
        o.close();
        audit.record(email, "CLOSE_OFFER", "JobOffer", id, o.getTitle());
    }

    private JobOffer owned(String email, Long id) {
        return offers.findByIdAndCompany_User_EmailIgnoreCase(id, email)
                .orElseThrow(() -> new AccessDeniedException("Offre absente ou non détenue par ce compte"));
    }

    public OfferDto dto(JobOffer o) {
        var c = o.getCompany();
        return new OfferDto(o.getId(), c.getId(), c.getName(), c.getSector(), o.getTitle(),
                o.getDescription(), o.getRequiredSpecialty(), o.getRequiredSkills(), o.getRequiredLevel(),
                o.getCity(), o.getContractType(), o.getStatus(), o.getPublishedAt());
    }

    private static String blank(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
