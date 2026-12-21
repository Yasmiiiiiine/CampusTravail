package dz.campustravail.service;

import java.io.InputStream;
import java.util.List;

/**
 * Couche d'abstraction PROGRES / MESRS.
 * Aujourd'hui : import batch CSV sécurisé par l'université.
 * Demain : branchement d'un adaptateur API officielle MESRS/PROGRES sans réécrire le métier.
 */
public interface ProgresSyncService {
    record ImportSummary(int created, int updated, int skipped, List<String> errors) { }

    ImportSummary importCsv(String universityEmail, InputStream csvStream);
}
