package dz.campustravail.service;

/**
 * Abstraction d'envoi d'e-mails transactionnels (vérification, réinitialisation, statut diplôme,
 * candidature, entretien). Branchez un adaptateur SMTP / Resend / Brevo en production.
 */
public interface EmailNotificationService {
    void send(String toEmail, String subject, String body);
}
