-- V2 : Recommandations d'audit backend Campus Travail
-- Historique de vérification académique, preuve QR, métadonnées documentaires,
-- journaux d'accès documents, consentements, messagerie rattachée aux candidatures.

-- 1. Code de preuve QR pour vérification publique limitée d'un diplôme
ALTER TABLE student
    ADD COLUMN IF NOT EXISTS verification_proof_code VARCHAR(64);
CREATE UNIQUE INDEX IF NOT EXISTS uk_student_proof_code
    ON student(verification_proof_code)
    WHERE verification_proof_code IS NOT NULL;

-- 2. Métadonnées de sécurité pour les documents privés
ALTER TABLE document
    ADD COLUMN IF NOT EXISTS nom_original VARCHAR(255),
    ADD COLUMN IF NOT EXISTS type_mime VARCHAR(120),
    ADD COLUMN IF NOT EXISTS taille_octets BIGINT,
    ADD COLUMN IF NOT EXISTS sha256_hash VARCHAR(64);

-- 3. Élargissement du cycle de vie des offres (OUVERTE, SUSPENDUE, FERMEE, ARCHIVEE)
CREATE INDEX IF NOT EXISTS idx_offer_city ON job_offer(city);
CREATE INDEX IF NOT EXISTS idx_offer_contract ON job_offer(type_contrat);

-- 4. Historique des décisions de vérification académique (audit immuable + révocation)
CREATE TABLE IF NOT EXISTS verification_event (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES student(id),
    university_id BIGINT NOT NULL REFERENCES university(id),
    verificateur_email VARCHAR(180) NOT NULL,
    ancien_statut VARCHAR(35),
    nouveau_statut VARCHAR(35) NOT NULL,
    source_verification VARCHAR(30) NOT NULL DEFAULT 'MANUEL',
    motif TEXT,
    date_decision TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_verif_event_student ON verification_event(student_id, date_decision DESC);
CREATE INDEX IF NOT EXISTS idx_verif_event_university ON verification_event(university_id, date_decision DESC);

-- 5. Journal d'accès aux documents privés
CREATE TABLE IF NOT EXISTS document_access_log (
    id BIGSERIAL PRIMARY KEY,
    document_id BIGINT NOT NULL REFERENCES document(id),
    acteur_email VARCHAR(180) NOT NULL,
    action VARCHAR(30) NOT NULL,
    date_acces TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_doc_access_document ON document_access_log(document_id, date_acces DESC);

-- 6. Consentements explicites du diplômé (visibilité, partage entreprise, traitement)
CREATE TABLE IF NOT EXISTS user_consent (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_user(id),
    consent_type VARCHAR(40) NOT NULL,
    granted BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_user_consent UNIQUE (user_id, consent_type)
);

-- 7. Messagerie encadrée (strictement liée à une candidature existante)
CREATE TABLE IF NOT EXISTS conversation (
    id BIGSERIAL PRIMARY KEY,
    application_id BIGINT NOT NULL UNIQUE REFERENCES application(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS message (
    id BIGSERIAL PRIMARY KEY,
    conversation_id BIGINT NOT NULL REFERENCES conversation(id),
    sender_email VARCHAR(180) NOT NULL,
    body TEXT NOT NULL,
    read_by_recipient BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_message_conversation ON message(conversation_id, sent_at ASC);
