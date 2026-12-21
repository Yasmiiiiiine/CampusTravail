package dz.campustravail.service;

import java.io.IOException;
import java.nio.file.*;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

/** Implémentation locale sécurisée (hors répertoire web public) — adaptée au dev / conteneur unique. */
@Service
public class LocalPrivateStorageService implements FileStorageService {
    private final Path storage;

    public LocalPrivateStorageService(@Value("${app.cv.storage-dir}") String dir) {
        this.storage = Path.of(dir).toAbsolutePath().normalize();
    }

    @Override
    public String storePdf(byte[] content) throws IOException {
        Files.createDirectories(storage);
        String key = UUID.randomUUID() + ".pdf";
        Path target = resolveSafe(key);
        Files.write(target, content, StandardOpenOption.CREATE_NEW);
        return key;
    }

    @Override
    public byte[] load(String storageKey) throws IOException {
        Path target = resolveSafe(storageKey);
        if (!Files.exists(target)) {
            throw new NoSuchElementException("Fichier introuvable sur le stockage privé.");
        }
        return Files.readAllBytes(target);
    }

    @Override
    public void delete(String storageKey) throws IOException {
        if (storageKey == null || storageKey.isBlank()) return;
        Path target = resolveSafe(storageKey);
        Files.deleteIfExists(target);
    }

    private Path resolveSafe(String key) {
        Path target = storage.resolve(key).normalize();
        if (!target.startsWith(storage)) {
            throw new AccessDeniedException("Chemin de stockage refusé.");
        }
        return target;
    }
}
