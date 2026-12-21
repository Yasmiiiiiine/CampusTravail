package dz.campustravail.controller;

import dz.campustravail.dto.StudentDtos.*;
import dz.campustravail.model.VerificationStatus;
import dz.campustravail.service.StudentService;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/** Endpoints de vérification académique historisée, preuve QR publique et export CSV établissement. */
@RestController
public class VerificationController {
    private final StudentService service;

    public VerificationController(StudentService service) {
        this.service = service;
    }

    @GetMapping("/api/university/verifications")
    public List<StudentFullDto> list(@RequestParam(required = false) VerificationStatus status, Authentication a) {
        return service.universityVerifications(a.getName(), status);
    }

    @PatchMapping("/api/university/verifications/{id}")
    public StudentFullDto decide(@PathVariable Long id, @Valid @RequestBody VerificationDecisionRequest r, Authentication a) {
        return service.decideVerification(a.getName(), id, r);
    }

    @GetMapping("/api/university/verifications/{id}/history")
    public List<VerificationEventDto> history(@PathVariable Long id, Authentication a) {
        return service.verificationHistory(a.getName(), id);
    }

    @GetMapping("/api/university/students/export")
    public ResponseEntity<byte[]> exportCsv(Authentication a) {
        byte[] csv = service.exportUniversityCsv(a.getName()).getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"registre-diplomes.csv\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv);
    }

    /** Vérification publique minimale par code de preuve QR (aucune donnée sensible exposée). */
    @GetMapping("/api/verify/{proofCode}")
    public PublicVerificationDto verifyByProof(@PathVariable String proofCode) {
        return service.publicVerify(proofCode);
    }
}
