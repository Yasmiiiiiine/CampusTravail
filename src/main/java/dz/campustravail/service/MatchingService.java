package dz.campustravail.service;

import dz.campustravail.dto.OfferDtos.OfferDto;
import dz.campustravail.dto.StudentDtos.StudentPublicDto;
import dz.campustravail.model.*;
import dz.campustravail.repository.JobOfferRepository;
import dz.campustravail.repository.StudentRepository;
import java.util.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Moteur de matching explicable à base de règles (section 6.2 du rapport d'audit) :
 * - Compétences requises : 40 %
 * - Formation / spécialité : 25 %
 * - Expérience : 15 %
 * - Localisation / mobilité : 10 %
 * - Langues et disponibilité : 10 %
 * Ce score sert uniquement d'aide à la mise en relation et ne prend aucune décision automatique.
 */
@Service
public class MatchingService {
    public static final int W_SKILLS = 40;
    public static final int W_EDUCATION = 25;
    public static final int W_EXPERIENCE = 15;
    public static final int W_LOCATION = 10;
    public static final int W_LANGUAGES = 10;
    private static final String DISCLAIMER = "Score indicatif explicable basé sur des règles — aucune décision automatique de recrutement.";

    private final StudentRepository students;
    private final JobOfferRepository offers;
    private final StudentService studentService;
    private final OfferService offerService;

    public MatchingService(StudentRepository students, JobOfferRepository offers,
                           StudentService studentService, OfferService offerService) {
        this.students = students;
        this.offers = offers;
        this.studentService = studentService;
        this.offerService = offerService;
    }

    public record CriterionScore(String criterion, int weight, int score, String detail) { }
    public record OfferMatchDto(OfferDto offer, int score, List<CriterionScore> breakdown, String disclaimer) { }
    public record CandidateMatchDto(StudentPublicDto candidate, int score, List<CriterionScore> breakdown, String disclaimer) { }

    @Transactional(readOnly = true)
    public List<OfferMatchDto> recommendOffersForStudent(String email) {
        Student s = students.findByUser_EmailIgnoreCase(email).orElseThrow();
        return offers.findByStatusOrderByPublishedAtDesc(OfferStatus.OUVERTE).stream()
                .map(o -> {
                    var res = compute(s, o);
                    return new OfferMatchDto(offerService.dto(o), res.total(), res.breakdown(), DISCLAIMER);
                })
                .sorted(Comparator.comparingInt(OfferMatchDto::score).reversed())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CandidateMatchDto> rankCandidatesForOffer(String companyEmail, Long offerId) {
        JobOffer o = offers.findByIdAndCompany_User_EmailIgnoreCase(offerId, companyEmail)
                .orElseThrow(() -> new AccessDeniedException("Offre absente ou non détenue par ce compte"));
        return students.searchAvailable(Availability.DISPONIBLE, null, null, null, null).stream()
                .map(s -> {
                    var res = compute(s, o);
                    return new CandidateMatchDto(studentService.publicDto(s), res.total(), res.breakdown(), DISCLAIMER);
                })
                .sorted(Comparator.comparingInt(CandidateMatchDto::score).reversed())
                .toList();
    }

    public record MatchResult(int total, List<CriterionScore> breakdown) { }

    public static MatchResult compute(Student s, JobOffer o) {
        StudentProfile p = s.getProfile();
        String pSkills = p == null ? "" : p.getSkills();
        String pLangs = p == null ? "" : p.getLanguages();
        String pExp = p == null ? "" : p.getExperiences();
        String pCity = p == null ? "" : p.getCity();
        Availability avail = p == null ? Availability.EN_PROCESSUS : p.getAvailability();

        // 1. Compétences requises (40 %)
        Set<String> required = tokenize(o.getRequiredSkills());
        Set<String> candidate = tokenize(pSkills);
        int matchedSkills = 0;
        for (String req : required) {
            if (candidate.contains(req)) matchedSkills++;
        }
        int skillsScore = required.isEmpty() ? W_SKILLS : (int) Math.round((matchedSkills * 1.0 / required.size()) * W_SKILLS);
        String skillsDetail = matchedSkills + "/" + required.size() + " compétence(s) correspondante(s)";

        // 2. Formation / spécialité (25 %)
        int eduScore = 0;
        String specReq = norm(o.getRequiredSpecialty());
        String specCand = norm(s.getSpecialty());
        String dipCand = norm(s.getDiploma());
        if (!specReq.isEmpty() && (specCand.contains(specReq) || specReq.contains(specCand) || dipCand.contains(specReq))) {
            eduScore += 15;
        }
        int lvlReq = levelRank(o.getRequiredLevel());
        int lvlCand = levelRank(s.getStudyLevel());
        if (lvlReq == 0 || lvlCand >= lvlReq) {
            eduScore += 10;
        } else if (lvlCand == lvlReq - 1) {
            eduScore += 5;
        }
        String eduDetail = "Spécialité " + (eduScore >= 15 ? "alignée" : "partielle") + ", niveau " + s.getStudyLevel();

        // 3. Expérience (15 %)
        int expScore = (pExp != null && !pExp.isBlank()) ? (pExp.length() > 60 ? 15 : 10) : 0;
        String expDetail = expScore > 0 ? "Expérience renseignée" : "Aucune expérience renseignée";

        // 4. Localisation (10 %)
        int locScore = (!norm(pCity).isEmpty() && norm(pCity).equals(norm(o.getCity()))) ? W_LOCATION : (norm(pCity).isEmpty() ? 0 : 4);
        String locDetail = locScore == W_LOCATION ? "Même ville (" + o.getCity() + ")" : "Ville différente (" + (pCity == null || pCity.isBlank() ? "non précisée" : pCity) + ")";

        // 5. Langues et disponibilité (10 %)
        int langAvailScore = 0;
        if (avail == Availability.DISPONIBLE) langAvailScore += 5;
        if (pLangs != null && !pLangs.isBlank()) langAvailScore += 5;
        String langDetail = (avail == Availability.DISPONIBLE ? "Disponible" : "Non disponible")
                + ((pLangs != null && !pLangs.isBlank()) ? ", langues renseignées" : ", langues manquantes");

        int total = Math.min(100, skillsScore + eduScore + expScore + locScore + langAvailScore);
        List<CriterionScore> breakdown = List.of(
                new CriterionScore("Compétences requises", W_SKILLS, skillsScore, skillsDetail),
                new CriterionScore("Formation / spécialité", W_EDUCATION, eduScore, eduDetail),
                new CriterionScore("Expérience", W_EXPERIENCE, expScore, expDetail),
                new CriterionScore("Localisation / mobilité", W_LOCATION, locScore, locDetail),
                new CriterionScore("Langues et disponibilité", W_LANGUAGES, langAvailScore, langDetail)
        );
        return new MatchResult(total, breakdown);
    }

    private static Set<String> tokenize(String raw) {
        Set<String> out = new LinkedHashSet<>();
        if (raw == null || raw.isBlank()) return out;
        for (String part : raw.split("[,;/·|]")) {
            String t = norm(part);
            if (!t.isEmpty()) out.add(t);
        }
        return out;
    }

    private static int levelRank(String raw) {
        String s = norm(raw);
        if (s.contains("doctorat") || s.contains("phd")) return 4;
        if (s.contains("master") || s.contains("ingenieur") || s.contains("pharmacie")) return 3;
        if (s.contains("licence") || s.contains("bachelor")) return 2;
        if (s.contains("bts") || s.contains("dut") || s.contains("ts")) return 1;
        return 0;
    }

    private static String norm(String s) {
        if (s == null) return "";
        return java.text.Normalizer.normalize(s.trim().toLowerCase(Locale.ROOT), java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
    }
}
