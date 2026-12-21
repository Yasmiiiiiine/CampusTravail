# Documentation API & Audit Backend — Campus Travail

Ce document synthétise l’alignement du backend Spring Boot (`dz.campustravail`) avec le **Rapport d’audit et de recommandations backend** du 21 décembre 2026.

## 1. Architecture & Persistence PostgreSQL

- **Framework** : Spring Boot `3.5.16` · Java `17` · Spring Security · Spring Data JPA · Bean Validation
- **Migrations versionnées** : **Flyway** (`flyway-core` + `flyway-database-postgresql`)
  - [`src/main/resources/db/migration/V1__initial_schema.sql`](src/main/resources/db/migration/V1__initial_schema.sql) : schéma complet initial (`app_user`, `university`, `student`, `student_profile`, `company`, `job_offer`, `application`, `application_status_history`, `interview`, `notification`, `document`, `audit_log`).
  - [`src/main/resources/db/migration/V2__backend_audit_enhancements.sql`](src/main/resources/db/migration/V2__backend_audit_enhancements.sql) : code de preuve QR (`student.verification_proof_code`), métadonnées & SHA-256 (`document`), historique des vérifications (`verification_event`), journaux d’accès (`document_access_log`), consentements (`user_consent`), messagerie (`conversation`, `message`).
  - [`src/main/resources/db/migration/V3__compliance_progres_tokens.sql`](src/main/resources/db/migration/V3__compliance_progres_tokens.sql) : jetons SHA-256 à usage unique (`auth_token` pour `EMAIL_VERIFY` / `PASSWORD_RESET`) et colonne `app_user.email_verified`.
- **Validation Hibernate** : `spring.jpa.hibernate.ddl-auto=validate` par défaut (`JPA_DDL_AUTO`).
- **Abstractions prêtes pour la production** : `FileStorageService` (`LocalPrivateStorageService` → remplaçable par S3 / Cloudflare R2 / MinIO), `EmailNotificationService` (`LoggingEmailNotificationService` → remplaçable par SMTP / Resend / Brevo), `ProgresSyncService` (`CsvProgresSyncService` → remplaçable par API MESRS/PROGRES).

## 2. Sécurité & Erreurs Structurées

- Hachage des mots de passe **BCrypt** ; jamais stockés en clair.
- Sessions serveur sécurisées (`HttpOnly`, `Secure`, `SameSite=Lax`, timeout `30m`, `sessionFixation.changeSessionId()`).
- Protection **CSRF** active (`CookieCsrfTokenRepository.withHttpOnlyFalse()`).
- Anti force brute (`LoginRateLimiter` : 5 échecs / 15 min → HTTP `429`).
- Identifiant de corrélation (`CorrelationIdFilter` → en-tête `X-Correlation-Id` et MDC).
- En-têtes CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- **Format d’erreur unifié** (`ApiExceptionHandler`) — aucune stack trace exposée :
  ```json
  {
    "code": "CONFLICT",
    "message": "Un compte existe déjà avec cette adresse e-mail.",
    "error": "Un compte existe déjà avec cette adresse e-mail.",
    "correlationId": "b62f8c7a-...",
    "timestamp": "2026-12-21T20:15:00Z"
  }
  ```

## 3. Contrat API REST

### Authentification & Comptes
| Méthode | Endpoint | Accès | Rôle |
|---|---|---|---|
| `GET` | `/api/auth/csrf` | Public | Jeton CSRF |
| `POST` | `/api/auth/register` | Public | Inscription `STUDENT` (statut `EN_ATTENTE`) ou `COMPANY` (interdit `ADMIN`/`UNIVERSITY`) |
| `POST` | `/api/auth/login` | Public | Connexion (form-urlencoded `email`, `password`) |
| `POST` | `/api/auth/logout` | Auth | Déconnexion |
| `GET` | `/api/auth/me` · `/api/users/me` | Auth | Utilisateur connecté |
| `POST` | `/api/users/me/deactivate` | Auth | Désactivation du compte et masquage du profil |
| `GET` | `/api/universities` | Public | Liste des établissements (formulaire d’inscription) |
| `GET` | `/api/wilayas` | Public | Référentiel officiel des 58 wilayas (`?pole=NORD\|CENTRE\|SUD`) |
| `POST` | `/api/auth/password-reset/request` | Public | Demande de réinitialisation (réponse neutre anti-énumération) |
| `POST` | `/api/auth/password-reset/confirm` | Public | Confirmation du nouveau mot de passe (jeton 30 min, usage unique) |
| `GET` | `/api/auth/verify-email?token=...` | Public | Confirmation d’adresse e-mail (jeton SHA-256, usage unique) |
| `GET` | `/api/student/me/export` | `STUDENT` | Export JSON des données personnelles (loi 18-07) |
| `DELETE` | `/api/student/me/account` | `STUDENT` | Suppression des documents et anonymisation du compte (loi 18-07) |
| `POST` | `/api/university/progres/import` | `UNIVERSITY` | Import batch CSV PROGRES (`matricule,email,nom,prenom,diplome,specialite,niveau,annee,moyenne`) |

### Profil diplômé & Consentements
| Méthode | Endpoint | Accès | Rôle |
|---|---|---|---|
| `GET` | `/api/student/me` | `STUDENT` | Dossier complet + `completionPercent`, `missingFields`, `verificationProofCode` |
| `PUT` | `/api/student/me/profile` | `STUDENT` | Mise à jour du bloc professionnel (jamais académique) |
| `GET` / `PUT` | `/api/student/me/consents` | `STUDENT` | Consentements explicites (`DATA_PROCESSING`, `PROFILE_VISIBILITY`, `COMPANY_SHARING`) |
| `GET` | `/api/students` | `COMPANY`, `ADMIN` | Recherche des candidats visibles et disponibles |

### Documents privés (PDF ≤ 2 Mo, `%PDF-`, SHA-256)
| Méthode | Endpoint | Accès | Rôle |
|---|---|---|---|
| `POST` | `/api/student/me/cv` · `/api/graduates/documents` | `STUDENT` | Upload PDF privé avec empreinte SHA-256 et journalisation |
| `GET` | `/api/student/me/documents` | `STUDENT` | Métadonnées des documents déposés |
| `GET` | `/api/documents/{id}/download` | Propriétaire / Université / Entreprise liée / `ADMIN` | Téléchargement autorisé et tracé dans `document_access_log` |
| `DELETE` | `/api/student/me/documents/{id}` | `STUDENT` | Suppression du document privé |

### Offres, Pagination & Matching explicable
| Méthode | Endpoint | Accès | Rôle |
|---|---|---|---|
| `GET` | `/api/offers` | Public | Liste plate des offres ouvertes (filtres optionnels `q`, `city`, `specialty`, `level`, `contractType`) |
| `GET` | `/api/jobs` | Public | Recherche paginée (`page`, `size` ≤ 50, `sort`: `recent` / `title_asc`) |
| `GET` | `/api/offers/{id}` · `/api/jobs/{id}` | Public | Détail d’une offre non archivée |
| `GET` / `POST` | `/api/company/offers` · `/api/company/jobs` | `COMPANY` | Liste / création des offres de l’entreprise |
| `PUT` | `/api/company/offers/{id}` · `/api/company/jobs/{id}` | `COMPANY` | Modification d’une offre ouverte/suspendue |
| `PATCH` | `/api/company/offers/{id}/status` · `/api/company/jobs/{id}/status` | `COMPANY` | Transition `OUVERTE`, `SUSPENDUE`, `FERMEE`, `ARCHIVEE` |
| `POST` | `/api/company/offers/{id}/close` | `COMPANY` | Clôture rapide (compatibilité) |
| `GET` | `/api/student/offers/recommended` | `STUDENT` | Offres classées avec détail du score (40/25/15/10/10) |
| `GET` | `/api/company/offers/{id}/matches` | `COMPANY` | Candidats disponibles classés avec explication |

### Candidatures & Entretiens
| Méthode | Endpoint | Accès | Rôle |
|---|---|---|---|
| `GET` | `/api/student/applications` | `STUDENT` | Historique des candidatures du diplômé |
| `POST` | `/api/student/applications` · `/api/jobs/{id}/applications` | `STUDENT` | Postuler (anti-doublon, plafond 5 actives) |
| `POST` | `/api/student/applications/draft` | `STUDENT` | Enregistrer un brouillon |
| `POST` | `/api/student/applications/{id}/submit` | `STUDENT` | Soumettre un brouillon |
| `POST` | `/api/student/applications/{id}/withdraw` | `STUDENT` | Retirer une candidature active |
| `GET` | `/api/company/applications` | `COMPANY` | Candidatures reçues par l’entreprise |
| `PATCH` | `/api/company/applications/{id}/status` · `/api/applications/{id}/status` | `COMPANY` | Transition contrôlée + historique + notification |
| `GET` / `POST` | `/api/student/interviews`, `/api/company/interviews`, `.../propose`, `.../accept`, `.../confirm`, `.../complete` | `STUDENT` / `COMPANY` | Entretiens (uniquement après `ADMITTED`) |

### Université & Vérification académique (QR + Historique + Révocation)
| Méthode | Endpoint | Accès | Rôle |
|---|---|---|---|
| `GET` | `/api/university/students` | `UNIVERSITY` | Dossiers rattachés à l’établissement |
| `PUT` | `/api/university/students/{id}/academic` | `UNIVERSITY` | Mise à jour académique + journalisation |
| `GET` | `/api/university/verifications` | `UNIVERSITY` | File filtrable par statut (`?status=EN_ATTENTE`, etc.) |
| `PATCH` | `/api/university/verifications/{id}` | `UNIVERSITY` | Décision (`VERIFIE_PAR_UNIVERSITE`, `REJETE`, `REVOQUE`, `EN_COURS`, `IMPOSSIBLE_A_VERIFIER`) — motif obligatoire pour rejet/révocation |
| `GET` | `/api/university/verifications/{id}/history` | `UNIVERSITY` | Historique immuable des décisions |
| `GET` | `/api/university/students/export` | `UNIVERSITY` | Export CSV RFC 4180 protégé contre l’injection de formules |
| `GET` | `/api/verify/{proofCode}` | Public | Preuve QR minimale (aucun email, matricule, date de naissance ni note) |

### Notifications, Messagerie & Métriques
| Méthode | Endpoint | Accès | Rôle |
|---|---|---|---|
| `GET` | `/api/notifications` · `/api/student/notifications` | Auth | Notifications de l’utilisateur connecté |
| `GET` | `/api/notifications/unread-count` | Auth | Compteur de non-lues |
| `POST` / `PATCH` | `/api/notifications/{id}/read` | Auth | Marquer comme lue |
| `POST` | `/api/notifications/read-all` | Auth | Tout marquer comme lu |
| `GET` | `/api/conversations` | Auth | Conversations liées aux candidatures de l’utilisateur |
| `POST` | `/api/conversations/application/{applicationId}` | Auth | Ouvrir/récupérer la conversation d’une candidature |
| `GET` / `POST` | `/api/conversations/{id}/messages` | Auth | Lire / envoyer des messages (participants uniquement) |
| `GET` | `/api/company/metrics` | `COMPANY` | Indicateurs de recrutement de l’entreprise |
| `GET` | `/api/admin/metrics` | `ADMIN` | Indicateurs globaux de supervision |
| `GET` | `/api/admin/audit-logs` | `ADMIN` | Journaux d’audit paginés |
| `GET` / `PATCH` | `/api/admin/users`, `/api/admin/users/{id}/active` | `ADMIN` | Gestion des comptes |

## 4. Limites connues & Étape suivante (hors périmètre immédiat)
- **Intégration PROGRES** : dépend d’un accès officiel et d’autorisations institutionnelles ; le champ `source_verification` dans `verification_event` est déjà prévu pour `PROGRES`.
- **Anti-abus distribué & antivirus** : `LoginRateLimiter` est en mémoire (instance unique) ; à déplacer vers Redis/WAF en cas de réplication horizontale, avec scan antivirus sur les PDF téléversés.
- **Liaison frontend public (`vercel-site/`) ↔ API** : les pages connectées de `src/main/resources/static/` consomment déjà le backend Spring Boot ; pour connecter aussi la démo Vercel, déployer le conteneur (`Dockerfile.vercel`) et pointer `APP_CORS_ALLOWED_ORIGIN` vers le domaine Vercel.
