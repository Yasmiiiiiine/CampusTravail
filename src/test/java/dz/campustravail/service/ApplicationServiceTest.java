package dz.campustravail.service;

import dz.campustravail.model.ApplicationStatus;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Vérifie le parcours demandé, notamment admission avant entretien et entretien avant recrutement. */
class ApplicationServiceTest {
    @Test void progressionPrincipaleRespecteOrdreEntretienApresAdmission(){
        assertTrue(ApplicationService.allowed(ApplicationStatus.DRAFT,ApplicationStatus.APPLIED));
        assertTrue(ApplicationService.allowed(ApplicationStatus.APPLIED,ApplicationStatus.UNDER_REVIEW));
        assertTrue(ApplicationService.allowed(ApplicationStatus.UNDER_REVIEW,ApplicationStatus.ADMITTED));
        assertFalse(ApplicationService.allowed(ApplicationStatus.ADMITTED,ApplicationStatus.INTERVIEW_SCHEDULED));
        assertTrue(ApplicationService.allowed(ApplicationStatus.INTERVIEW_DONE,ApplicationStatus.EMPLOYED));
    }
    @Test void transitionsIllogiquesEtStatutsTerminauxRefuses(){
        assertFalse(ApplicationService.allowed(ApplicationStatus.APPLIED,ApplicationStatus.EMPLOYED));
        assertFalse(ApplicationService.allowed(ApplicationStatus.ADMITTED,ApplicationStatus.EMPLOYED));
        assertFalse(ApplicationService.allowed(ApplicationStatus.EMPLOYED,ApplicationStatus.REJECTED));
        assertFalse(ApplicationService.allowed(ApplicationStatus.REJECTED,ApplicationStatus.UNDER_REVIEW));
        assertFalse(ApplicationService.allowed(ApplicationStatus.WITHDRAWN,ApplicationStatus.APPLIED));
    }
    @Test void listeAttentePeutRevenirEnExamenEtRefusPossible(){
        assertTrue(ApplicationService.allowed(ApplicationStatus.WAITLIST,ApplicationStatus.UNDER_REVIEW));
        assertTrue(ApplicationService.allowed(ApplicationStatus.WAITLIST,ApplicationStatus.REJECTED));
    }
}
