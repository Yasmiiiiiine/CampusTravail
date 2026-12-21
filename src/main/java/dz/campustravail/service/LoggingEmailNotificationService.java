package dz.campustravail.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/** Implémentation par défaut sans secret SMTP : journalise la notification sans exposer de contenu sensible. */
@Service
public class LoggingEmailNotificationService implements EmailNotificationService {
    private static final Logger log = LoggerFactory.getLogger(LoggingEmailNotificationService.class);

    @Override
    public void send(String toEmail, String subject, String body) {
        log.info("[EMAIL-OUTBOX] destinataire={}, sujet={}", maskEmail(toEmail), subject);
    }

    private static String maskEmail(String email) {
        if (email == null) return "n/a";
        int at = email.indexOf('@');
        if (at <= 1) return "***";
        return email.charAt(0) + "***" + email.substring(at);
    }
}
