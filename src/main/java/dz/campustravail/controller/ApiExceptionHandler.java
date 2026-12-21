package dz.campustravail.controller;

import dz.campustravail.security.CorrelationIdFilter;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.NoSuchElementException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/**
 * Gestionnaire global d'erreurs REST :
 * renvoie un format JSON structuré avec code, message compréhensible,
 * correlationId et horodatage, sans jamais exposer de trace technique.
 */
@RestControllerAdvice
public class ApiExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> invalid(MethodArgumentNotValidException e) {
        return body(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Vérifiez les champs envoyés.");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> bad(IllegalArgumentException e) {
        return body(HttpStatus.BAD_REQUEST, "BAD_REQUEST", e.getMessage());
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> state(IllegalStateException e) {
        String msg = e.getMessage() == null ? "Opération impossible." : e.getMessage();
        if (msg.startsWith("CONFLICT:")) {
            return body(HttpStatus.CONFLICT, "CONFLICT", msg.substring("CONFLICT:".length()));
        }
        return body(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_STATE", msg);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> integrity(DataIntegrityViolationException e) {
        log.warn("Contrainte d'intégrité violée [{}]", correlationId());
        return body(HttpStatus.CONFLICT, "DATA_CONFLICT", "Cette opération entre en conflit avec un enregistrement existant.");
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> tooBig(MaxUploadSizeExceededException e) {
        return body(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE", "Le fichier dépasse la taille maximale autorisée (2 Mo).");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> denied(AccessDeniedException e) {
        return body(HttpStatus.FORBIDDEN, "FORBIDDEN", "Accès refusé.");
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, Object>> missing(NoSuchElementException e) {
        return body(HttpStatus.NOT_FOUND, "NOT_FOUND", "Élément introuvable.");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> unexpected(Exception e) {
        String cid = correlationId();
        log.error("Erreur interne non gérée [{}]", cid, e);
        return body(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Une erreur interne est survenue. Réessayez plus tard.");
    }

    private ResponseEntity<Map<String, Object>> body(HttpStatus status, String code, String message) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("code", code);
        m.put("message", message);
        m.put("error", message); // compatibilité avec le frontend existant (api.js)
        m.put("correlationId", correlationId());
        m.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(status).body(m);
    }

    private static String correlationId() {
        String cid = MDC.get(CorrelationIdFilter.MDC_KEY);
        return cid == null ? "n/a" : cid;
    }
}
