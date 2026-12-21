-- Migration initiale : socle Campus Travail (alignée sur les entités JPA existantes).
CREATE TABLE IF NOT EXISTS app_user (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(180) NOT NULL UNIQUE,
    mot_de_passe_hash VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('UNIVERSITY','STUDENT','COMPANY','ADMIN')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    date_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS university (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    city VARCHAR(100) NOT NULL,
    code VARCHAR(30) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL UNIQUE REFERENCES app_user(id)
);

CREATE TABLE IF NOT EXISTS student (
    id BIGSERIAL PRIMARY KEY,
    university_id BIGINT NOT NULL REFERENCES university(id),
    matricule VARCHAR(40) NOT NULL UNIQUE,
    nom VARCHAR(80) NOT NULL,
    prenom VARCHAR(80) NOT NULL,
    date_naissance DATE,
    diplome VARCHAR(150) NOT NULL,
    specialite VARCHAR(150) NOT NULL,
    niveau_etudes VARCHAR(80) NOT NULL,
    annee_obtention INTEGER,
    average DOUBLE PRECISION,
    statut_verification VARCHAR(35) NOT NULL,
    date_verification TIMESTAMP,
    user_id BIGINT NOT NULL UNIQUE REFERENCES app_user(id)
);

CREATE TABLE IF NOT EXISTS student_profile (
    student_id BIGINT PRIMARY KEY REFERENCES student(id),
    bio TEXT,
    chemin_cv VARCHAR(500),
    competences TEXT,
    langues TEXT,
    experiences TEXT,
    city VARCHAR(100),
    disponibilite VARCHAR(20) NOT NULL,
    profil_visible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS company (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    sector VARCHAR(120) NOT NULL,
    city VARCHAR(100) NOT NULL,
    description TEXT,
    user_id BIGINT NOT NULL UNIQUE REFERENCES app_user(id)
);

CREATE TABLE IF NOT EXISTS job_offer (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL REFERENCES company(id),
    title VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    specialite_requise VARCHAR(150) NOT NULL,
    competences_requises TEXT NOT NULL,
    niveau_requis VARCHAR(80) NOT NULL,
    city VARCHAR(100) NOT NULL,
    type_contrat VARCHAR(20) NOT NULL,
    status VARCHAR(15) NOT NULL,
    date_publication TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS application (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES student(id),
    job_offer_id BIGINT NOT NULL REFERENCES job_offer(id),
    status VARCHAR(32) NOT NULL,
    date_candidature TIMESTAMP NOT NULL,
    date_mise_a_jour TIMESTAMP NOT NULL,
    note_recruteur TEXT,
    CONSTRAINT uk_application_student_offer UNIQUE (student_id, job_offer_id)
);

CREATE TABLE IF NOT EXISTS application_status_history (
    id BIGSERIAL PRIMARY KEY,
    application_id BIGINT NOT NULL REFERENCES application(id),
    ancien_statut VARCHAR(32),
    nouveau_statut VARCHAR(32) NOT NULL,
    date_changement TIMESTAMP NOT NULL,
    auteur VARCHAR(180) NOT NULL,
    commentaire TEXT
);

CREATE TABLE IF NOT EXISTS interview (
    id BIGSERIAL PRIMARY KEY,
    application_id BIGINT NOT NULL UNIQUE REFERENCES application(id),
    date_heure TIMESTAMP NOT NULL,
    mode VARCHAR(20) NOT NULL,
    lieu_ou_lien VARCHAR(500),
    status VARCHAR(20) NOT NULL,
    candidat_a_accepte BOOLEAN NOT NULL DEFAULT FALSE,
    propose_par VARCHAR(180) NOT NULL,
    notes TEXT
);

CREATE TABLE IF NOT EXISTS notification (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_user(id),
    message VARCHAR(500) NOT NULL,
    lue BOOLEAN NOT NULL DEFAULT FALSE,
    date_notification TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS document (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES student(id),
    type VARCHAR(30) NOT NULL,
    chemin_prive VARCHAR(500) NOT NULL,
    date_ajout TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_log (
    id BIGSERIAL PRIMARY KEY,
    acteur_email VARCHAR(180) NOT NULL,
    action VARCHAR(80) NOT NULL,
    type_cible VARCHAR(80) NOT NULL,
    id_cible VARCHAR(80),
    date_action TIMESTAMP NOT NULL,
    details TEXT
);

CREATE INDEX IF NOT EXISTS idx_student_specialite ON student(specialite);
CREATE INDEX IF NOT EXISTS idx_student_verification ON student(statut_verification);
CREATE INDEX IF NOT EXISTS idx_profile_disponibilite ON student_profile(disponibilite);
CREATE INDEX IF NOT EXISTS idx_application_statut ON application(status);
CREATE INDEX IF NOT EXISTS idx_offer_specialite ON job_offer(specialite_requise);
CREATE INDEX IF NOT EXISTS idx_offer_statut ON job_offer(status);
CREATE INDEX IF NOT EXISTS idx_audit_date ON audit_log(date_action);
CREATE INDEX IF NOT EXISTS idx_interview_date ON interview(date_heure);
CREATE INDEX IF NOT EXISTS idx_notification_user_lue ON notification(user_id, lue);
