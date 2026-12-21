package dz.campustravail.controller;

import dz.campustravail.dto.OfferDtos.*;
import dz.campustravail.model.ContractType;
import dz.campustravail.service.OfferService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class OfferController {
    private final OfferService service;

    public OfferController(OfferService s) {
        service = s;
    }

    /** Compatibilité ascendante : renvoie la liste plate des offres ouvertes (avec filtres optionnels). */
    @GetMapping("/api/offers")
    public List<OfferDto> open(@RequestParam(required = false) String q,
                               @RequestParam(required = false) String city,
                               @RequestParam(required = false) String specialty,
                               @RequestParam(required = false) String level,
                               @RequestParam(required = false) ContractType contractType) {
        if (q == null && city == null && specialty == null && level == null && contractType == null) {
            return service.open();
        }
        return service.searchOpen(q, city, specialty, level, contractType, 0, 50, "recent").items();
    }

    /** Contrat REST paginé recommandé par l'audit backend. */
    @GetMapping("/api/jobs")
    public PageResponse<OfferDto> paged(@RequestParam(required = false) String q,
                                        @RequestParam(required = false) String city,
                                        @RequestParam(required = false) String specialty,
                                        @RequestParam(required = false) String level,
                                        @RequestParam(required = false) ContractType contractType,
                                        @RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "12") int size,
                                        @RequestParam(defaultValue = "recent") String sort) {
        return service.searchOpen(q, city, specialty, level, contractType, page, size, sort);
    }

    @GetMapping({"/api/offers/{id}", "/api/jobs/{id}"})
    public OfferDto detail(@PathVariable Long id) {
        return service.getOpenById(id);
    }

    @GetMapping({"/api/company/offers", "/api/company/jobs"})
    public List<OfferDto> mine(Authentication a) {
        return service.mine(a.getName());
    }

    @PostMapping({"/api/company/offers", "/api/company/jobs"})
    public OfferDto create(@Valid @RequestBody CreateOfferRequest r, Authentication a) {
        return service.create(a.getName(), r);
    }

    @PutMapping({"/api/company/offers/{id}", "/api/company/jobs/{id}"})
    public OfferDto update(@PathVariable Long id, @Valid @RequestBody CreateOfferRequest r, Authentication a) {
        return service.update(a.getName(), id, r);
    }

    @PatchMapping({"/api/company/offers/{id}/status", "/api/company/jobs/{id}/status"})
    public OfferDto status(@PathVariable Long id, @Valid @RequestBody OfferStatusRequest r, Authentication a) {
        return service.changeStatus(a.getName(), id, r.status());
    }

    @PostMapping("/api/company/offers/{id}/close")
    public Map<String, Boolean> close(@PathVariable Long id, Authentication a) {
        service.close(a.getName(), id);
        return Map.of("ok", true);
    }

    @GetMapping("/api/company/profile")
    public dz.campustravail.dto.CompanyDtos.CompanyView profile(Authentication a) {
        return service.companyProfile(a.getName());
    }

    @PutMapping("/api/company/profile")
    public dz.campustravail.dto.CompanyDtos.CompanyView updateProfile(
            @Valid @RequestBody dz.campustravail.dto.CompanyDtos.CompanyUpdateRequest r, Authentication a) {
        return service.updateCompanyProfile(a.getName(), r);
    }
}
