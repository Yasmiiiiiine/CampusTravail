package dz.campustravail.controller;

import dz.campustravail.dto.OfferDtos.*;
import dz.campustravail.service.OfferService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class OfferController {
    private final OfferService service; public OfferController(OfferService s){service=s;}
    @GetMapping("/api/offers") public java.util.List<OfferDto> open(){return service.open();}
    @GetMapping("/api/company/offers") public java.util.List<OfferDto> mine(Authentication a){return service.mine(a.getName());}
    @PostMapping("/api/company/offers") public OfferDto create(@Valid @RequestBody CreateOfferRequest r,Authentication a){return service.create(a.getName(),r);}
    @PutMapping("/api/company/offers/{id}") public OfferDto update(@PathVariable Long id,@Valid @RequestBody CreateOfferRequest r,Authentication a){return service.update(a.getName(),id,r);}
    @PostMapping("/api/company/offers/{id}/close") public java.util.Map<String,Boolean> close(@PathVariable Long id,Authentication a){service.close(a.getName(),id);return java.util.Map.of("ok",true);}
    @GetMapping("/api/company/profile") public dz.campustravail.dto.CompanyDtos.CompanyView profile(Authentication a){return service.companyProfile(a.getName());}
    @PutMapping("/api/company/profile") public dz.campustravail.dto.CompanyDtos.CompanyView updateProfile(@Valid @RequestBody dz.campustravail.dto.CompanyDtos.CompanyUpdateRequest r,Authentication a){return service.updateCompanyProfile(a.getName(),r);}
}
