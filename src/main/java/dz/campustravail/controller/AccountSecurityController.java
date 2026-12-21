package dz.campustravail.controller;

import dz.campustravail.model.AppUser;
import dz.campustravail.model.AuthToken;
import dz.campustravail.model.AuthTokenType;
import dz.campustravail.repository.AppUserRepository;
import dz.campustravail.repository.AuthTokenRepository;
import dz.campustravail.service.AuditService;
import dz.campustravail.service.EmailNotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/** Vérification d'e-mail et réinitialisation de mot de passe via jetons SHA-256 à usage unique. */
@RestController
@RequestMapping("/api/auth")
public class AccountSecurityController {
    private static final SecureRandom RNG = new SecureRandom();

    private final AppUserRepository users;
    private final AuthTokenRepository tokens;
    private final PasswordEncoder encoder;
    private final EmailNotificationService emails;
    private final AuditService audit;
    private final String publicBaseUrl;

    public AccountSecurityController(AppUserRepository users, AuthTokenRepository tokens,
                                     PasswordEncoder encoder, EmailNotificationService emails,
                                     AuditService audit,
                                     @Value("${app.public-base-url:https://campus-travail.vercel.app}") String baseUrl) {
        this.users = users;
        this.tokens = tokens;
        this.encoder = encoder;
        this.emails = emails;
        this.audit = audit;
        this.publicBaseUrl = baseUrl;
    }

    public record ResetRequest(@NotBlank @Email @Size(max = 180) String email) { }
    public record ResetConfirm(@NotBlank @Size(max = 200) String token, @NotBlank @Size(min = 10, max = 128) String newPassword) { }

    @PostMapping("/password-reset/request")
    @Transactional
    public Map<String, String> requestReset(@Valid @RequestBody ResetRequest r) {
        // Réponse volontairement neutre pour empêcher l'énumération des adresses e-mail.
        users.findByEmailIgnoreCase(r.email().trim()).ifPresent(u -> {
            if (!u.isActive()) return;
            String raw = generateToken();
            tokens.save(new AuthToken(u, sha256(raw), AuthTokenType.PASSWORD_RESET, LocalDateTime.now().plusMinutes(30)));
            emails.send(u.getEmail(), "Campus Travail — Réinitialisation du mot de passe",
                    "Utilisez ce lien valable 30 minutes : " + publicBaseUrl + "/connexion.html?reset=" + raw);
            audit.record(u.getEmail(), "REQUEST_PASSWORD_RESET", "AppUser", u.getId(), "Jeton généré (valable 30 min)");
        });
        return Map.of("message", "Si cette adresse correspond à un compte actif, un lien de réinitialisation a été envoyé.");
    }

    @PostMapping("/password-reset/confirm")
    @Transactional
    public Map<String, String> confirmReset(@Valid @RequestBody ResetConfirm r) {
        AuthToken tok = tokens.findByTokenHashAndTokenType(sha256(r.token().trim()), AuthTokenType.PASSWORD_RESET)
                .orElseThrow(() -> new IllegalArgumentException("Lien de réinitialisation invalide ou expiré."));
        if (!tok.isValidNow()) {
            throw new IllegalArgumentException("Lien de réinitialisation invalide ou expiré.");
        }
        AppUser u = tok.getUser();
        u.setPasswordHash(encoder.encode(r.newPassword()));
        tok.markUsed();
        audit.record(u.getEmail(), "CONFIRM_PASSWORD_RESET", "AppUser", u.getId(), "Mot de passe réinitialisé");
        return Map.of("message", "Votre mot de passe a été mis à jour.");
    }

    @GetMapping("/verify-email")
    @Transactional
    public Map<String, String> verifyEmail(@RequestParam String token) {
        AuthToken tok = tokens.findByTokenHashAndTokenType(sha256(token.trim()), AuthTokenType.EMAIL_VERIFY)
                .orElseThrow(() -> new IllegalArgumentException("Lien de vérification invalide ou expiré."));
        if (!tok.isValidNow()) {
            throw new IllegalArgumentException("Lien de vérification invalide ou expiré.");
        }
        AppUser u = tok.getUser();
        u.setEmailVerified(true);
        tok.markUsed();
        audit.record(u.getEmail(), "VERIFY_EMAIL", "AppUser", u.getId(), "Adresse e-mail confirmée");
        return Map.of("message", "Adresse e-mail confirmée avec succès.");
    }

    public static String generateToken() {
        byte[] bytes = new byte[32];
        RNG.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String sha256(String raw) {
        try {
            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponible", e);
        }
    }
}
