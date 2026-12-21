package dz.campustravail.controller;

import dz.campustravail.model.ApplicationStatus;
import dz.campustravail.model.OfferStatus;
import dz.campustravail.repository.ApplicationRepository;
import dz.campustravail.repository.JobOfferRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Indicateurs de recrutement pour l'entreprise connectée. */
@RestController
public class MetricsController {
    private final JobOfferRepository offers;
    private final ApplicationRepository applications;

    public MetricsController(JobOfferRepository offers, ApplicationRepository applications) {
        this.offers = offers;
        this.applications = applications;
    }

    @GetMapping("/api/company/metrics")
    @Transactional(readOnly = true)
    public Map<String, Object> companyMetrics(Authentication a) {
        String email = a.getName();
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            if (st != ApplicationStatus.DRAFT) {
                byStatus.put(st.name(), applications.countByJobOffer_Company_User_EmailIgnoreCaseAndStatus(email, st));
            }
        }
        return Map.of(
                "totalOffers", offers.countByCompany_User_EmailIgnoreCase(email),
                "openOffers", offers.countByCompany_User_EmailIgnoreCaseAndStatus(email, OfferStatus.OUVERTE),
                "totalApplications", applications.countByJobOffer_Company_User_EmailIgnoreCase(email),
                "applicationsByStatus", byStatus
        );
    }
}
