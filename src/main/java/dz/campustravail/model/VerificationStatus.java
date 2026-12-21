package dz.campustravail.model;

/**
 * État de vérification du dossier académique par l'université.
 * Aligné avec les statuts recommandés dans le rapport d'audit backend (section 6.3).
 */
public enum VerificationStatus {
    NON_VERIFIE,
    EN_ATTENTE,
    EN_COURS,
    VERIFIE_PAR_UNIVERSITE,
    REJETE,
    REVOQUE,
    IMPOSSIBLE_A_VERIFIER
}
