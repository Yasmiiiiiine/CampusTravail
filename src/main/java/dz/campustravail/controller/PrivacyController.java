package dz.campustravail.controller;

import dz.campustravail.model.Availability;
import dz.campustravail.model.Document;
import dz.campustravail.model.Student;
import dz.campustravail.repository.*;
import dz.campustravail.service.AuditService;
import dz.campustravail.service.FileStorageService;
import dz.campustravail.service.StudentService;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/**
 * Conformité protection des données personnelles (loi algérienne 18-07) :
 * - Droit d'accès et de portabilité : export complet JSON
 * - Droit à l'effacement : suppression des documents privés et anonymisation du compte
 */
@RestController
@RequestMapping("/api/student/me")
public class PrivacyController {
    private final StudentRepository students;
    private final StudentService studentService;
    private final ApplicationRepository applications;
    private final DocumentRepository documents;
    private final DocumentAccessLogRepository accessLogs;
    private final UserConsentRepository consents;
    private final FileStorageService storage;
    private final AuditService audit;

    public PrivacyController(StudentRepository students, StudentService studentService,
                             ApplicationRepository applications, DocumentRepository documents,
                             DocumentAccessLogRepository accessLogs, UserConsentRepository consents,
                             FileStorageService storage, AuditService audit) {
        this.students = students;
        this.studentService = studentService;
        this.applications = applications;
        this.documents = documents;
        this.accessLogs = accessLogs;
        this.consents = consents;
        this.storage = storage;
        this.audit = audit;
    }

    @GetMapping("/export")
    @Transactional
    public Map<String, Object> exportMyData(Authentication auth) {
        String email = auth.getName();
        Student s = students.findByUser_EmailIgnoreCase(email).orElseThrow();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("exportedAt", Instant.now().toString());
        out.put("legalBasis", "Droit d'accès / portabilité — Loi 18-07");
        out.put("profile", studentService.full(s));
        out.put("applicationsCount", applications.findByStudent_User_EmailIgnoreCaseOrderByUpdatedAtDesc(email).size());
        out.put("documents", documents.findByStudent_User_EmailIgnoreCaseOrderByCreatedAtDesc(email).stream()
                .map(d -> Map.of("id", d.getId(), "type", d.getType(), "filename", d.getOriginalFilename() == null ? "" : d.getOriginalFilename(), "createdAt", d.getCreatedAt()))
                .toList());
        out.put("consents", consents.findByUser_EmailIgnoreCase(email).stream()
                .map(c -> Map.of("type", c.getConsentType(), "granted", c.isGranted(), "updatedAt", c.getUpdatedAt()))
                .toList());
        audit.record(email, "EXPORT_PERSONAL_DATA", "Student", s.getId(), "Export loi 18-07");
        return out;
    }

    @DeleteMapping("/account")
    @Transactional
    public Map<String, String> deleteMyAccount(Authentication auth, HttpServletRequest req) throws IOException {
        String email = auth.getName();
        Student s = students.findByUser_EmailIgnoreCase(email).orElseThrow();
        for (Document doc : documents.findByStudent_User_EmailIgnoreCaseOrderByCreatedAtDesc(email)) {
            storage.delete(doc.getPath());
            accessLogs.deleteByDocument_Id(doc.getId());
            documents.delete(doc);
        }
        if (s.getProfile() != null) {
            s.getProfile().update("", "", "", "", "", false);
            s.getProfile().setCvPath(null);
            s.getProfile().setAvailability(Availability.EMPLOYE);
        }
        s.anonymizePersonalData();
        s.getUser().anonymizeEmail("deleted-" + s.getId() + "@anonymized.local");
        audit.record("anonymized", "DELETE_PERSONAL_ACCOUNT", "Student", s.getId(), "Suppression / anonymisation loi 18-07");
        var session = req.getSession(false);
        if (session != null) session.invalidate();
        return Map.of("message", "Vos documents privés ont été supprimés et votre compte a été anonymisé.");
    }
}
