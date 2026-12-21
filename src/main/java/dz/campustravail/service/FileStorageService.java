package dz.campustravail.service;

import java.io.IOException;

/**
 * Abstraction de stockage privé des fichiers (CV, lettres, justificatifs).
 * Permet de remplacer le stockage disque local par S3, Cloudflare R2 ou MinIO
 * sans modifier les contrôleurs ni le métier.
 */
public interface FileStorageService {
    /** Enregistre les octets sous un identifiant opaque unique et retourne la clé de stockage. */
    String storePdf(byte[] content) throws IOException;

    /** Lit les octets correspondant à une clé stockée. */
    byte[] load(String storageKey) throws IOException;

    /** Supprime le fichier associé à une clé stockée (idempotent). */
    void delete(String storageKey) throws IOException;
}
