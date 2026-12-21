package dz.campustravail.controller;

import dz.campustravail.service.MatchingService;
import dz.campustravail.service.MatchingService.CandidateMatchDto;
import dz.campustravail.service.MatchingService.OfferMatchDto;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/** Endpoints de recommandation explicable (offres pour diplômé, candidats pour entreprise). */
@RestController
public class MatchingController {
    private final MatchingService matching;

    public MatchingController(MatchingService matching) {
        this.matching = matching;
    }

    @GetMapping("/api/student/offers/recommended")
    public List<OfferMatchDto> recommendOffers(Authentication a) {
        return matching.recommendOffersForStudent(a.getName());
    }

    @GetMapping("/api/company/offers/{id}/matches")
    public List<CandidateMatchDto> rankCandidates(@PathVariable Long id, Authentication a) {
        return matching.rankCandidatesForOffer(a.getName(), id);
    }
}
