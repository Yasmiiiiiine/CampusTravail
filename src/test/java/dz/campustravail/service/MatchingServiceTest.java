package dz.campustravail.service;

import dz.campustravail.model.*;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Tests unitaires du moteur de matching explicable (section 6.2 du rapport d'audit). */
class MatchingServiceTest {
    private static Student makeStudent(String specialty, String level, String skills, String langs, String exp, String city, Availability avail) {
        AppUser u = new AppUser("test@univ-bouira.dz", "hash", UserRole.STUDENT);
        University uni = new University("Akli Mohand Oulhadj", "Bouira", "AMO", new AppUser("amo@univ-bouira.dz", "hash", UserRole.UNIVERSITY));
        Student s = new Student(uni, u, "33142605", "B.", "Amine", LocalDate.of(2003, 1, 1),
                "Master " + specialty, specialty, level, 2027, 15.48, VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        s.setProfile(new StudentProfile(s, "Bio", skills, langs, exp, city, avail, true));
        return s;
    }

    private static JobOffer makeOffer(String specialty, String level, String skills, String city) {
        Company c = new Company("Bouira Tech", "Informatique", city, "Desc", new AppUser("rh@bouiratech.dz", "hash", UserRole.COMPANY));
        return new JobOffer(c, "Développeur Java", "Desc", specialty, skills, level, city, ContractType.CDI);
    }

    @Test
    void perfectMatchReachesHighScoreWithExplainableBreakdown() {
        Student s = makeStudent("Informatique", "Master", "Java, Spring Boot, SQL", "Arabe, Français",
                "Stage de fin d'études de 6 mois en développement backend Java et PostgreSQL", "Bouira", Availability.DISPONIBLE);
        JobOffer o = makeOffer("Informatique", "Master", "Java, Spring Boot, SQL", "Bouira");

        MatchingService.MatchResult res = MatchingService.compute(s, o);
        assertEquals(100, res.total());
        assertEquals(5, res.breakdown().size());
        assertEquals(40, res.breakdown().get(0).weight());
        assertEquals(25, res.breakdown().get(1).weight());
        assertEquals(15, res.breakdown().get(2).weight());
        assertEquals(10, res.breakdown().get(3).weight());
        assertEquals(10, res.breakdown().get(4).weight());
    }

    @Test
    void partialMatchCalculatesProportionalSkillScore() {
        Student s = makeStudent("Gestion", "Licence", "Java, Excel", "", "", "Oran", Availability.EN_PROCESSUS);
        JobOffer o = makeOffer("Informatique", "Master", "Java, Spring Boot", "Bouira");

        MatchingService.MatchResult res = MatchingService.compute(s, o);
        assertTrue(res.total() < 50);
        assertEquals(20, res.breakdown().get(0).score());
        assertEquals(0, res.breakdown().get(2).score());
        assertEquals(0, res.breakdown().get(4).score());
    }
}
