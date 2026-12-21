package dz.campustravail.controller;

import dz.campustravail.model.Document;
import dz.campustravail.model.DocumentAccessLog;
import dz.campustravail.model.DocumentType;
import dz.campustravail.model.Student;
import dz.campustravail.repository.ApplicationRepository;
import dz.campustravail.repository.DocumentAccessLogRepository;
import dz.campustravail.repository.DocumentRepository;
import dz.campustravail.repository.StudentRepository;
import dz.campustravail.service.AuditService;
import java.io.IOException;
import java.nio.file.*;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Gestion des documents privés (CV, lettres) hors des ressources web publiques :
 * - Vérification de la signature binaire PDF (%PDF-) et taille max 2 Mo
 * - Empreinte SHA-256 et métadonnées persistées en base
 * - Téléchargement strictement autorisé et journalisé dans document_access_log
 */
@RestController
public class CvController {
    private static final long MAX_BYTES = 2L * 1024 * 1024;

    private final StudentRepository students;
    private final DocumentRepository documents;
    private final DocumentAccessLogRepository accessLogs;
    private final ApplicationRepository applications;
    private final AuditService audit;
    private final Path storage;

    public CvController(StudentRepository s, DocumentRepository d, DocumentAccessLogRepository al,
                        ApplicationRepository apps, AuditService a,
                        @Value("${app.cv.storage-dir}") String dir) {
        this.students = s;
        this.documents = d;
        this.accessLogs = al;
        this.applications = apps;
        this.audit = a;
        this.storage = Path.of(dir).toAbsolutePath().normalize();
    }

    public record DocumentView(Long id, DocumentType type, String originalFilename, String mimeType,
                               Long sizeBytes, String sha256Hash, LocalDateTime createdAt) { }

    @PostMapping(value = {"/api/student/me/cv", "/api/graduates/documents"}, consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public Map<String, Object> upload(@RequestParam("file") MultipartFile file,
                                      @RequestParam(defaultValue = "CV") DocumentType type,
                                      Authentication auth) throws IOException {
        if (file.isEmpty() || file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("Le document PDF doit peser au maximum 2 Mo.");
        }
        byte[] bytes = file.getBytes();
        if (bytes.length < 5 || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D' || bytes[3] != 'F' || bytes[4] != '-') {
            throw new IllegalArgumentException("Seuls les vrais fichiers PDF sont acceptés.");
        }
        Student s = students.findByUser_EmailIgnoreCase(auth.getName()).orElseThrow();
        Files.createDirectories(storage);
        String storedName = UUID.randomUUID() + ".pdf";
        Path target = storage.resolve(storedName).normalize();
        if (!target.startsWith(storage)) {
            throw new AccessDeniedException("Chemin refusé");
        }
        Files.write(target, bytes, StandardOpenOption.CREATE_NEW);
        String original = sanitizeFilename(file.getOriginalFilename());
        String sha256 = sha256Hex(bytes);
        Document doc = documents.save(new Document(s, type, storedName, original, "application/pdf", (long) bytes.length, sha256));
        accessLogs.save(new DocumentAccessLog(doc, auth.getName(), "UPLOAD"));
        if (type == DocumentType.CV && s.getProfile() != null) {
            s.getProfile().setCvPath(storedName);
        }
        audit.record(auth.getName(), "UPLOAD_DOCUMENT", "Document", doc.getId(), type + " PDF privé ajouté");
        return Map.of("id", doc.getId(), "sha256", sha256, "message", "Document PDF enregistré dans un espace privé.");
    }

    @GetMapping("/api/student/me/documents")
    @Transactional(readOnly = true)
    public List<DocumentView> listMine(Authentication auth) {
        return documents.findByStudent_User_EmailIgnoreCaseOrderByCreatedAtDesc(auth.getName()).stream()
                .map(d -> new DocumentView(d.getId(), d.getType(), d.getOriginalFilename(),
                        d.getMimeType(), d.getSizeBytes(), d.getSha256Hash(), d.getCreatedAt()))
                .toList();
    }

    @GetMapping("/api/documents/{id}/download")
    @Transactional
    public ResponseEntity<byte[]> download(@PathVariable Long id, Authentication auth) throws IOException {
        Document doc = documents.findById(id).orElseThrow();
        if (!canRead(doc, auth)) {
            throw new AccessDeniedException("Accès refusé à ce document.");
        }
        Path target = storage.resolve(doc.getPath()).normalize();
        if (!target.startsWith(storage) || !Files.exists(target)) {
            throw new java.util.NoSuchElementException("Fichier introuvable sur le stockage privé.");
        }
        byte[] bytes = Files.readAllBytes(target);
        accessLogs.save(new DocumentAccessLog(doc, auth.getName(), "DOWNLOAD"));
        audit.record(auth.getName(), "DOWNLOAD_DOCUMENT", "Document", doc.getId(), doc.getType().name());
        String filename = sanitizeFilename(doc.getOriginalFilename());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }

    @DeleteMapping("/api/student/me/documents/{id}")
    @Transactional
    public Map<String, Boolean> delete(@PathVariable Long id, Authentication auth) throws IOException {
        Document doc = documents.findByIdAndStudent_User_EmailIgnoreCase(id, auth.getName())
                .orElseThrow(() -> new AccessDeniedException("Document introuvable ou non autorisé."));
        Path target = storage.resolve(doc.getPath()).normalize();
        if (target.startsWith(storage)) {
            Files.deleteIfExists(target);
        }
        Student s = doc.getStudent();
        if (doc.getType() == DocumentType.CV && s.getProfile() != null && doc.getPath().equals(s.getProfile().getCvPath())) {
            s.getProfile().setCvPath(null);
        }
        accessLogs.deleteByDocument_Id(doc.getId());
        documents.delete(doc);
        audit.record(auth.getName(), "DELETE_DOCUMENT", "Document", id, doc.getType().name());
        return Map.of("ok", true);
    }

    private boolean canRead(Document doc, Authentication auth) {
        String email = auth.getName();
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) return true;
        Student owner = doc.getStudent();
        if (owner.getUser().getEmail().equalsIgnoreCase(email)) return true;
        if (owner.getUniversity().getUser().getEmail().equalsIgnoreCase(email)) return true;
        return applications.existsByStudent_IdAndJobOffer_Company_User_EmailIgnoreCase(owner.getId(), email);
    }

    private static String sanitizeFilename(String raw) {
        if (raw == null || raw.isBlank()) return "document.pdf";
        String base = Path.of(raw).getFileName().toString().replaceAll("[^A-Za-z0-9._-]", "_");
        if (!base.toLowerCase().endsWith(".pdf")) base += ".pdf";
        return base.length() > 120 ? base.substring(0, 116) + ".pdf" : base;
    }

    private static String sha256Hex(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponible", e);
        }
    }
}
