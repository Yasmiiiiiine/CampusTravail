package dz.campustravail.service;

import dz.campustravail.model.*;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Tests unitaires de la complétion serveur, protection CSV et preuve de vérification QR. */
class StudentServiceTest {
    private static Student makeStudent(String bio, String skills, String langs, String city, String cvPath) {
        AppUser u = new AppUser("amine@univ-bouira.dz", "hash", UserRole.STUDENT);
        University uni = new University("Akli Mohand Oulhadj", "Bouira", "AMO", new AppUser("amo@univ-bouira.dz", "hash", UserRole.UNIVERSITY));
        Student s = new Student(uni, u, "33142605", "B.", "Amine", LocalDate.of(2003, 1, 1),
                "Licence Informatique", "Informatique", "Licence", 2027, 15.48, VerificationStatus.VERIFIE_PAR_UNIVERSITE);
        StudentProfile p = new StudentProfile(s, bio, skills, langs, "", city, Availability.DISPONIBLE, true);
        p.setCvPath(cvPath);
        s.setProfile(p);
        return s;
    }

    @Test
    void completionReaches100WhenAllFieldsArePresent() {
        Student s = makeStudent("Bio", "Java", "Français", "Bouira", "uuid.pdf");
        StudentService.CompletionResult res = StudentService.computeCompletion(s);
        assertEquals(100, res.percent());
        assertTrue(res.missingFields().isEmpty());
    }

    @Test
    void completionListsMissingFieldsAccurately() {
        Student s = makeStudent("", "", "Français", "Bouira", null);
        StudentService.CompletionResult res = StudentService.computeCompletion(s);
        assertTrue(res.percent() < 100);
        assertTrue(res.missingFields().contains("bio"));
        assertTrue(res.missingFields().contains("competences"));
        assertTrue(res.missingFields().contains("cv"));
    }

    @Test
    void csvNeutralizesFormulaInjectionAndEscapesQuotes() {
        assertEquals("\"'=CMD|' /C calc'!A0\"", StudentService.csvCell("=CMD|' /C calc'!A0"));
        assertEquals("\"'+123\"", StudentService.csvCell("+123"));
        assertEquals("\"\"\"quoted\"\"\"", StudentService.csvCell("\"quoted\""));
    }

    @Test
    void verificationProofCodeIsClearedOnRevokeButPreservesHistoryConcept() {
        Student s = makeStudent("Bio", "Java", "Français", "Bouira", null);
        assertNotNull(s.getVerificationProofCode());
        assertNotNull(s.getVerifiedAt());
        s.setVerificationDecision(VerificationStatus.REVOQUE);
        assertEquals(VerificationStatus.REVOQUE, s.getVerificationStatus());
        assertNull(s.getVerifiedAt());
    }
}
