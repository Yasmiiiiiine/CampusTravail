package dz.campustravail.service;

import dz.campustravail.model.InterviewStatus;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Tests unitaires du référentiel des 58 wilayas et de la détection de conflits d'entretiens. */
class BackendComplianceTest {
    @Test
    void wilayaCatalogContainsAll58WilayasIncludingBouira() {
        assertEquals(58, WilayaCatalog.ALL.size());
        assertTrue(WilayaCatalog.ALL.stream().anyMatch(w -> w.code().equals("10") && w.name().equals("Bouira") && w.pole().equals("CENTRE")));
        assertFalse(WilayaCatalog.findByPole("NORD").isEmpty());
        assertFalse(WilayaCatalog.findByPole("CENTRE").isEmpty());
        assertFalse(WilayaCatalog.findByPole("SUD").isEmpty());
        assertEquals(58, WilayaCatalog.findByPole("NORD").size()
                + WilayaCatalog.findByPole("CENTRE").size()
                + WilayaCatalog.findByPole("SUD").size());
    }

    @Test
    void interviewConflictDetectionFlagsOverlapsOnlyForActiveSlots() {
        LocalDateTime slot = LocalDateTime.of(2026, 12, 22, 10, 0);
        assertTrue(InterviewService.overlaps(slot, slot.plusMinutes(30), InterviewStatus.CONFIRME));
        assertTrue(InterviewService.overlaps(slot, slot.minusMinutes(45), InterviewStatus.PROPOSE));
        assertFalse(InterviewService.overlaps(slot, slot.plusHours(2), InterviewStatus.CONFIRME));
        assertFalse(InterviewService.overlaps(slot, slot.plusMinutes(15), InterviewStatus.ANNULE));
        assertFalse(InterviewService.overlaps(slot, slot.plusMinutes(15), InterviewStatus.TERMINE));
    }
}
