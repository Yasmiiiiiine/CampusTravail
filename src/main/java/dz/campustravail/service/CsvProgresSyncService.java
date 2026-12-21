package dz.campustravail.service;

import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Import batch CSV PROGRES pour une université authentifiée.
 * Format attendu (en-tête obligatoire) :
 *   matricule,email,nom,prenom,diplome,specialite,niveau,annee,moyenne
 */
@Service
public class CsvProgresSyncService implements ProgresSyncService {
    private static final int MAX_ROWS = 2000;
    private static final SecureRandom RNG = new SecureRandom();

    private final UniversityRepository universities;
    private final AppUserRepository users;
    private final StudentRepository students;
    private final VerificationEventRepository verificationEvents;
    private final AuditService audit;
    private final PasswordEncoder encoder;

    public CsvProgresSyncService(UniversityRepository universities, AppUserRepository users,
                                 StudentRepository students, VerificationEventRepository verificationEvents,
                                 AuditService audit, PasswordEncoder encoder) {
        this.universities = universities;
        this.users = users;
        this.students = students;
        this.verificationEvents = verificationEvents;
        this.audit = audit;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public ImportSummary importCsv(String universityEmail, InputStream csvStream) {
        University uni = universities.findByUser_EmailIgnoreCase(universityEmail)
                .orElseThrow(() -> new IllegalArgumentException("Compte université introuvable."));

        int created = 0, updated = 0, skipped = 0;
        List<String> errors = new ArrayList<>();

        try (BufferedReader br = new BufferedReader(new InputStreamReader(csvStream, StandardCharsets.UTF_8))) {
            String header = br.readLine();
            if (header == null || !header.toLowerCase(Locale.ROOT).contains("matricule")) {
                throw new IllegalArgumentException("En-tête CSV invalide. Colonnes attendues : matricule,email,nom,prenom,diplome,specialite,niveau,annee,moyenne");
            }
            String line;
            int row = 1;
            while ((line = br.readLine()) != null) {
                row++;
                if (row > MAX_ROWS + 1) {
                    errors.add("Limite atteinte (" + MAX_ROWS + " lignes max par import).");
                    break;
                }
                if (line.isBlank()) continue;
                String[] cols = splitCsv(line);
                if (cols.length < 7) {
                    skipped++;
                    errors.add("Ligne " + row + " : colonnes insuffisantes.");
                    continue;
                }
                String matricule = cols[0].trim();
                String email = cols[1].trim().toLowerCase(Locale.ROOT);
                String lastName = cols[2].trim();
                String firstName = cols[3].trim();
                String diploma = cols[4].trim();
                String specialty = cols[5].trim();
                String level = cols[6].trim();
                Integer year = cols.length > 7 && !cols[7].isBlank() ? parseIntSafe(cols[7].trim()) : null;
                Double avg = cols.length > 8 && !cols[8].isBlank() ? parseDoubleSafe(cols[8].trim()) : null;

                if (matricule.isEmpty() || email.isEmpty() || lastName.isEmpty() || firstName.isEmpty() || diploma.isEmpty()) {
                    skipped++;
                    errors.add("Ligne " + row + " : champs obligatoires manquants.");
                    continue;
                }

                Optional<Student> existing = students.findByMatriculeIgnoreCase(matricule);
                if (existing.isPresent()) {
                    Student s = existing.get();
                    if (!s.getUniversity().getId().equals(uni.getId())) {
                        skipped++;
                        errors.add("Ligne " + row + " : matricule rattaché à un autre établissement.");
                        continue;
                    }
                    VerificationStatus old = s.getVerificationStatus();
                    s.updateAcademic(diploma, specialty, level, year, avg, VerificationStatus.VERIFIE_PAR_UNIVERSITE);
                    verificationEvents.save(new VerificationEvent(s, uni, universityEmail, old,
                            VerificationStatus.VERIFIE_PAR_UNIVERSITE, "PROGRES_CSV", "Import batch PROGRES CSV"));
                    updated++;
                } else {
                    if (users.findByEmailIgnoreCase(email).isPresent()) {
                        skipped++;
                        errors.add("Ligne " + row + " : e-mail déjà utilisé (" + email + ").");
                        continue;
                    }
                    byte[] rand = new byte[24];
                    RNG.nextBytes(rand);
                    String tempHash = encoder.encode(Base64.getUrlEncoder().withoutPadding().encodeToString(rand));
                    AppUser u = users.save(new AppUser(email, tempHash, UserRole.STUDENT));
                    Student s = new Student(uni, u, matricule, lastName, firstName, null,
                            diploma, specialty, level, year, avg, VerificationStatus.VERIFIE_PAR_UNIVERSITE);
                    s.setProfile(new StudentProfile(s, "", "", "", "", uni.getCity(), Availability.DISPONIBLE, true));
                    students.save(s);
                    verificationEvents.save(new VerificationEvent(s, uni, universityEmail, null,
                            VerificationStatus.VERIFIE_PAR_UNIVERSITE, "PROGRES_CSV", "Création via import batch PROGRES CSV"));
                    created++;
                }
            }
        } catch (IOException e) {
            throw new IllegalStateException("Impossible de lire le fichier CSV PROGRES.", e);
        }

        audit.record(universityEmail, "PROGRES_CSV_IMPORT", "University", uni.getId(),
                "created=" + created + ", updated=" + updated + ", skipped=" + skipped);
        return new ImportSummary(created, updated, skipped, errors);
    }

    private static String[] splitCsv(String line) {
        char sep = line.contains(";") && !line.contains(",") ? ';' : ',';
        List<String> out = new ArrayList<>();
        StringBuilder cur = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char ch = line.charAt(i);
            if (ch == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    cur.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (ch == sep && !inQuotes) {
                out.add(cur.toString());
                cur.setLength(0);
            } else {
                cur.append(ch);
            }
        }
        out.add(cur.toString());
        return out.toArray(new String[0]);
    }

    private static Integer parseIntSafe(String s) {
        try { return Integer.parseInt(s); } catch (NumberFormatException e) { return null; }
    }

    private static Double parseDoubleSafe(String s) {
        try { return Double.parseDouble(s.replace(',', '.')); } catch (NumberFormatException e) { return null; }
    }
}
