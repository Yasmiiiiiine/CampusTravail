package dz.campustravail.model;

/** Étapes possibles du parcours d'une candidature. */
public enum ApplicationStatus {
    DRAFT, APPLIED, UNDER_REVIEW, ADMITTED, INTERVIEW_SCHEDULED, INTERVIEW_DONE,
    EMPLOYED, WAITLIST, REJECTED, WITHDRAWN
}
