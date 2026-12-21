package dz.campustravail.controller;

import dz.campustravail.service.ProgresSyncService;
import dz.campustravail.service.ProgresSyncService.ImportSummary;
import java.io.IOException;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** Import batch PROGRES CSV réservé aux universités authentifiées. */
@RestController
@RequestMapping("/api/university/progres")
public class ProgresController {
    private static final long MAX_BYTES = 2L * 1024 * 1024;
    private final ProgresSyncService progres;

    public ProgresController(ProgresSyncService progres) {
        this.progres = progres;
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ImportSummary importCsv(@RequestParam("file") MultipartFile file, Authentication a) throws IOException {
        if (file.isEmpty() || file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("Le fichier CSV doit peser au maximum 2 Mo.");
        }
        return progres.importCsv(a.getName(), file.getInputStream());
    }
}
