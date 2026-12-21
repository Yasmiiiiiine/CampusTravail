# Détails du prototype pédagogique

Prototype Java/Spring Boot et PostgreSQL, avec des pages HTML/CSS/JavaScript natives. Toutes les personnes, universités, entreprises, offres et candidatures sont fictives.

> **DONNÉES DE DÉMONSTRATION** — n'ajoute aucune donnée personnelle réelle à ce prototype.
>
> **Intégration PROGRES : non fonctionnelle (prévue ultérieurement)**. Aucune connexion réelle ni simulation d'API PROGRES n'est intégrée.

## Site public sur Vercel (Windows)

Deux modes sont préparés. Pour montrer tout de suite la maquette au public, déploie le dossier `vercel-site` seul : il ne nécessite pas de base ni de compilation, et ses actions fictives sont gardées dans le navigateur. Pour essayer les comptes, les rôles et les candidatures réelles du prototype, déploie la racine du projet avec `Dockerfile.vercel` et connecte une base PostgreSQL persistante externe.

1. Depuis l'Explorateur Windows, ouvrir le dossier qui contient ce `README.md` et `pom.xml`.
2. Préparer un dépôt GitHub vide et envoyer ce dossier avec les commandes Windows du guide [docs/DEPLOIEMENT-VERCEL-WINDOWS.md](docs/DEPLOIEMENT-VERCEL-WINDOWS.md). Ne jamais ajouter `.env`, un CV réel ou un mot de passe personnel.
3. Dans Vercel, choisir **Add New → Project**, connecter GitHub et importer le dépôt.
4. Pour la **démo publique simple**, régler **Root Directory** à `vercel-site`, choisir **Other** comme framework, laisser la commande de build vide, puis cliquer **Deploy**. L'adresse Vercel est publique; aucun serveur ni PostgreSQL n'est nécessaire pour cette version.
5. Pour l'**application Java complète**, créer un second projet Vercel depuis le même dépôt, régler **Root Directory** à la racine, puis définir `DB_URL`, `DB_USER` et `DB_PASSWORD` pour une base PostgreSQL persistante. Le `Dockerfile.vercel` compile Spring Boot; cliquer ensuite **Deploy**.

⚠️ Je n'ai pas accès à tes comptes GitHub/Vercel ni à une base externe : je ne peux donc pas créer l'URL publique depuis ce dossier. La configuration est prête, mais le dépôt GitHub et le clic **Deploy** doivent être faits depuis tes comptes. La démo simple est visible sans base; l'application Java complète a besoin de PostgreSQL. Le stockage CV local au conteneur est éphémère : ne dépose aucun CV réel sur cette version.

Documentation Vercel : [conteneurs Docker sur Vercel](https://vercel.com/blog/dockerfile-on-vercel) et [déploiement depuis Git](https://vercel.com/docs/deployments/overview).
## État du prototype

- ✅ Application Spring Boot avec API REST, sessions, rôles, PostgreSQL et pages HTML/CSS/JavaScript natifs.
- ✅ Séparation des données académiques (écriture université) et professionnelles (écriture étudiant).
- ✅ Recherche de candidats limitée aux profils visibles et disponibles; vue publique sans matricule, date de naissance ni moyenne.
- ✅ Maximum de 5 candidatures actives par diplômé; les dossiers fermés restent dans l'historique.
- ✅ Parcours strict : `APPLIED` → `UNDER_REVIEW` → `ADMITTED` → entretien accepté/confirmé → `INTERVIEW_DONE` → `EMPLOYED`. Rejet, liste d'attente et retrait sont aussi prévus.
- ✅ Le recrutement est atomique : disponibilité `EMPLOYE`, profil masqué et autres candidatures actives clôturées; aucun compte ni historique n'est supprimé.
- ✅ Comptes de démonstration créés automatiquement et mots de passe stockés avec BCrypt.
- ✅ Deux espaces connectés séparés : étudiant (dossier, offres, candidatures, entretiens, notifications) et entreprise (offres, recherche, suivi, agenda).
- ✅ Page publique interactive et responsive incluse dans le déploiement Vercel; sa simulation de candidature utilise uniquement le stockage local du navigateur.
- ✅ Espaces étudiant, entreprise et université reliés par une navigation commune dans la démo publique (`/etudiant.html`, `/entreprise.html`, `/universite.html`); données fictives et aucune action réelle envoyée.
- ⚠️ PROGRES, messagerie réelle, paiement et offres commerciales Free/Pro/Enterprise sont hors prototype.
- ✅ Le dossier étudiant permet le dépôt PDF privé (maximum 2 Mo) via l'API.
- ⚠️ Sur Vercel, le disque local des conteneurs est éphémère : le CV n'est pas durable; aucun CV réel ne doit être ajouté.
- ⚠️ Je ne peux pas certifier la compilation ici : Maven/PostgreSQL ne sont pas installés dans l'environnement de création. Exécuter les vérifications ci-dessous sous Linux/NetBeans.

## Structure et architecture

```text
Campus Travail/
├── pom.xml
├── Dockerfile.vercel
├── vercel.json
├── README.md
├── docs/
│   ├── DEPLOIEMENT-VERCEL-WINDOWS.md
│   └── STRUCTURE.md
└── src/main/
    ├── java/dz/campustravail/
    │   ├── CampusTravailApplication.java
    │   ├── controller/   # API REST et validation HTTP
    │   ├── dto/          # vues sans champs sensibles inutiles
    │   ├── model/        # entités JPA
    │   ├── repository/   # interfaces Spring Data
    │   ├── security/     # rôles, sessions, BCrypt, CSRF
    │   └── service/      # règles métier et traçabilité
    └── resources/
        ├── application.properties
        ├── schema.sql
        └── static/       # HTML, CSS et JavaScript natifs
```

La démonstration publique, séparée de l'application Spring Boot, se trouve dans `vercel-site/` : `index.html` est la page d'accueil et `etudiant.html`, `entreprise.html` et `universite.html` donnent accès aux trois espaces de démonstration. Une navigation commune permet de passer d'un espace à l'autre. Le guide de déploiement et la carte complète des dossiers sont rangés dans `docs/`.

```text
Navigateur (HTML/CSS/JS) → Contrôleurs REST → Services (règles métier)
→ Repositories (Spring Data JPA) → PostgreSQL
```

## Technologies et démarrage sous Linux

Technologies imposées respectées : Java 17, Spring Boot 3.5.16, Maven, PostgreSQL, NetBeans et HTML/CSS/JavaScript sans framework. Les sources TypeScript des effets et de la navigation sont compilées en JavaScript statique (`tsc -p vercel-site-src/tsconfig.json`) ; aucun runtime Node.js n'est nécessaire en production.

1. Installer un JDK 17 et Maven, puis vérifier `java -version` et `mvn -version`.
2. Installer PostgreSQL avec le gestionnaire de paquets de votre distribution. Sur Ubuntu, consulter le guide officiel [PostgreSQL pour Ubuntu](https://www.postgresql.org/download/linux/ubuntu/).
3. Dans `psql` en tant qu'administrateur PostgreSQL, créer le rôle et la base :

```sql
CREATE ROLE campus_app LOGIN PASSWORD 'choisir-un-mot-de-passe-local';
CREATE DATABASE campus_travail OWNER campus_app;
```

4. Dans le terminal Linux qui lancera l'application, définir les variables (remplacer le mot de passe par celui choisi localement) :

```bash
export DB_URL='jdbc:postgresql://localhost:5432/campus_travail'
export DB_USER='campus_app'
export DB_PASSWORD='choisir-un-mot-de-passe-local'
export APP_CORS_ALLOWED_ORIGIN='http://localhost:8080'
```

5. À la racine du projet :

```bash
mvn clean package
mvn spring-boot:run
```

6. Ouvrir `http://localhost:8080/login.html`. Hibernate crée/actualise les tables à partir des entités. `src/main/resources/schema.sql` est le schéma de référence à examiner ou utiliser manuellement sur une base vide; l'initialiseur SQL automatique est désactivé.

### Voir le front-end immédiatement sous Windows

Dans l'Explorateur Windows, ouvre ce dossier, tape `powershell` dans la barre d'adresse et appuie sur Entrée. Lance `powershell -ExecutionPolicy Bypass -File .\serve-preview.ps1`, puis visite `http://127.0.0.1:8080/`. Cette prévisualisation PowerShell sert la page d'accueil et le prototype sans Node.js, Java ni PostgreSQL; seules les interactions explicitement simulées dans la page d'accueil fonctionnent. Garde la fenêtre PowerShell ouverte pendant la visite et arrête le serveur avec Ctrl+C. Pour les espaces connectés et l'API, il faut lancer Spring Boot et PostgreSQL.

### Lancer l'application Java sous Windows

Installer un JDK 17, Maven et PostgreSQL, créer la base avec les instructions ci-dessus adaptées à Windows, définir `DB_URL`, `DB_USER` et `DB_PASSWORD` dans PowerShell, puis lancer `mvn spring-boot:run`. Ouvrir `http://localhost:8080/`.

### Vérifier PostgreSQL

```bash
pg_isready -h localhost -p 5432
psql "$DB_URL" -U "$DB_USER" -c 'select current_database(), current_user;'
```

### NetBeans — projet « unloadable »

1. Ouvrir le dossier contenant `pom.xml` avec **Open Project**; choisir un projet Maven.
2. Dans **Tools → Java Platforms**, enregistrer un JDK 17 et le sélectionner pour le projet.
3. Clic droit sur le projet → **Reload POM** ou **Download Dependencies**. Vérifier l'onglet Maven et le dépôt réseau si les dépendances ne sont pas téléchargées.
4. Si Maven indique un POM invalide, lire la première erreur XML, vérifier balises et version; ne pas remplacer le projet par un ancien projet Node.
5. Lancer **Clean and Build**. Si l'IDE garde un ancien état, fermer/réouvrir le projet puis redémarrer NetBeans. Nettoyer le cache NetBeans uniquement si l'index Maven reste bloqué après vérification du POM.

Causes fréquentes : JDK incompatible ou absent; Maven hors ligne; dépendance non téléchargée; ouverture du sous-dossier plutôt que celui qui contient `pom.xml`; erreurs de syntaxe XML; mauvais profil de compilation.

### Dépannage au lancement

- **Port 8080 occupé** : arrêter l'autre serveur ou lancer avec `PORT=8081 mvn spring-boot:run`, puis ouvrir le port correspondant.
- **Mot de passe PostgreSQL refusé** : vérifier `DB_USER`, `DB_PASSWORD`, que le rôle possède la base, et que PostgreSQL accepte une connexion locale.
- **403 lors d'une modification** : vérifier le rôle du compte et le jeton CSRF (le JavaScript du prototype le lit dans le cookie `XSRF-TOKEN`). Une université ne peut pas modifier le dossier d'une autre université.
- **Table introuvable** : vérifier la connexion à la bonne base et consulter le démarrage Hibernate. Pour une base pré-remplie manuellement, comparer les noms au schéma SQL et redémarrer ensuite l'application.
- **Identifiants refusés** : utiliser exactement un courriel et le mot de passe des comptes fictifs ci-dessus; vérifier que l'initialiseur a terminé et que l'application pointe sur la base attendue.
- **Page vide / API indisponible** : confirmer que Maven affiche `Started CampusTravailApplication`, puis consulter les erreurs dans le terminal.

## Schéma relationnel

```text
app_user 1──0..1 university
app_user 1──0..1 student 1──1 student_profile
university 1──* student
app_user 1──0..1 company 1──* job_offer
student 1──* application *──1 job_offer
application 1──* application_status_history
app_user (courriel acteur) 1──* audit_log
```

`schema.sql` définit les tables, clés étrangères et unicités. Les index `idx_student_specialite`, `idx_profile_disponibilite`, `idx_application_statut` et ceux des offres accélèrent les recherches et filtres courants sans parcourir toute la table. Les entités JPA correspondantes se trouvent dans `model/`.

## Comptes de démonstration

Mot de passe commun : **CampusDemo2026!**. Ils sont fictifs et créés au premier démarrage sur une base vierge.

| Rôle | Courriel |
|---|---|
| Administrateur | `admin@demo.campustravail.dz` |
| Université | `universite@demo.campustravail.dz` |
| Université Akli Mohand Oulhadj | `amo@demo.campustravail.dz` |
| Université Constantine | `constantine@demo.campustravail.dz` |
| Entreprise TechAlger | `entreprise@demo.campustravail.dz` |
| Étudiante Ibtessam | `ibtessam@demo.campustravail.dz` |
| Étudiant Amine | `amine@demo.campustravail.dz` |

Le jeu initial contient les huit diplômés demandés, quatre sociétés et six offres. Des comptes de démonstration supplémentaires existent pour les sociétés, universités et étudiants. L'initialiseur ne recharge pas les données une fois le compte administrateur présent. Pour recréer les données, utiliser une base de démonstration vide.

## Pages et API

- `/login.html` : connexion.
- `/` : page de présentation publique (sur Vercel, page interactive locale de démonstration).
- `/etudiant.html` (dans `vercel-site`) : assistant étudiant public en sept étapes, sans connexion; données fictives enregistrées sur l'appareil du visiteur.
- `/etudiant.html`, `/dossier-etudiant.html` : espace diplômé et profil professionnel.
- `/candidature/candidature.html` : assistant étudiant en sept étapes; profil, CV, offres et candidatures sont reliés aux API Spring existantes.
- `/catalogue.html`, `/candidatures-etudiant.html`, `/entretiens-etudiant.html`, `/notifications.html` : parcours étudiant.
- `/entreprise.html`, `/candidates.html`, `/offers.html`, `/applications.html`, `/agenda-entreprise.html` : parcours entreprise.
- `/candidates.html` : recherche avec spécialité, compétence, niveau et ville.
- `/offers.html` : liste des offres; formulaire de publication réservé à l'entreprise.
- `/applications.html` : progression et statuts.
- `/profile.html` : profil professionnel étudiant.
- `/university.html` : gestion académique des diplômés de l'université connectée.
- `/admin.html` : activation/désactivation des comptes.

Sur la page d'accueil Vercel, les interactions de présentation (recherche d'offres et candidature fictive) restent dans le stockage local du navigateur. Les espaces authentifiés appellent le serveur Spring et PostgreSQL.

L'assistant de candidature conserve localement les informations personnelles et les formations complémentaires, car les routes de dossier correspondantes ne sont pas encore présentes. Le profil professionnel, le dépôt privé du CV, les brouillons de candidatures et leur soumission utilisent les routes existantes. Le dépôt des autres justificatifs et la soumission atomique du dossier complet restent à développer.

Exemples d'API (connexion d'abord; les requêtes modifiant des données utilisent le jeton CSRF `X-XSRF-TOKEN`) :

```http
GET /api/offers
GET /api/students?specialty=Génie%20logiciel&skills=Java&level=Master
POST /api/student/applications   {"offerId":1}
PATCH /api/company/applications/1/status   {"status":"UNDER_REVIEW","comment":"Dossier reçu"}
```

## 5 scénarios de démonstration enseignant

Les résultats ci-dessous sont le comportement attendu à valider après le lancement.

1. **Recherche Java** : se connecter comme entreprise; ouvrir candidats; saisir `Génie logiciel`, `Java`, `Master`. Amine apparaît en profil public avec diplôme vérifié, sans matricule ni date de naissance.
2. **Candidature** : le jeu initial contient déjà la candidature fictive d'Amine à Développeur Java Junior (`APPLIED`) pour permettre de commencer directement le suivi. Une nouvelle candidature peut être créée avec un autre profil disponible et une offre à laquelle il n'a pas déjà postulé.
3. **Admission et entretien** : l'entreprise fait passer APPLIED à UNDER_REVIEW puis ADMITTED; elle propose un créneau, le diplômé l'accepte et l'entreprise le confirme; après l'entretien réalisé (`INTERVIEW_DONE`), l'entreprise peut recruter (`EMPLOYED`). Chaque transition est historisée.
4. **Recrutement sans suppression** : après EMPLOYED, Amine n'est plus renvoyé par la recherche des profils disponibles; sa candidature et son historique restent conservés. Un passage direct de APPLIED à EMPLOYED est refusé.
5. **Droits** : l'étudiant modifie sa bio et ses compétences, mais ne peut pas appeler l'API de mise à jour académique; l'université peut modifier les dossiers qui lui appartiennent, mais reçoit 403 sur un dossier d'une autre université.

La base de démonstration contient également Karim déjà employé, conservé dans le système et absent de la recherche.

## Protection des données et sécurité

Le consentement, la finalité, la minimisation, la durée de conservation et le droit de suppression doivent être définis et validés par un juriste avant tout usage réel. Les dossiers académiques officiels sont la responsabilité de l'université. Le CV est accepté par endpoint uniquement comme PDF de 2 Mo maximum et écrit hors de `static/`, sous un nom UUID. Les requêtes JPA sont paramétrées; les entrées sont validées par Bean Validation; les pages construisent le texte avec `textContent` et échappent ainsi les chaînes utilisateur. La protection CSRF reste activée pour les formulaires REST; CORS n'autorise que l'origine configurée.

| Menace | Protection du prototype |
|---|---|
| Mot de passe récupéré | BCrypt; aucun mot de passe en clair dans la base |
| Accès au dossier d'un autre acteur | Rôles Spring Security et contrôle de propriété dans les services |
| Fuite des données académiques | DTO public réduit; données complètes seulement au diplômé/à son université |
| Injection SQL | Repositories JPA et paramètres nommés |
| XSS dans les profils | Affichage par `textContent`, pas d'insertion HTML utilisateur |
| Requête forgée depuis un autre site | Jeton CSRF de session; CORS limité |
| CV malveillant ou trop volumineux | Vérification PDF, limite 2 Mo, stockage privé hors web |
| Action contestée / historique perdu | `audit_log`, historique des statuts, aucune suppression d'un dossier recruté |
| Secrets de base exposés | `DB_URL`, `DB_USER`, `DB_PASSWORD` par variables d'environnement |

## Avant une vraie production

- Déployer derrière HTTPS, protéger les secrets et limiter les tentatives de connexion.
- Ajouter sauvegardes/restaurations testées, surveillance, journalisation et procédure d'incident.
- Faire un audit de sécurité, tests automatisés complets et validation juridique/protection des données.
- Définir le consentement candidat, les durées de conservation, la suppression/anonymisation et le traitement des CV.
- Connecter un service de courriel sécurisé si une messagerie/notification réelle est décidée.
- Ne faire une passerelle PROGRES qu'avec API officielle, accord de l'université et validation réglementaire.
- Paiement et abonnements Free/Pro/Enterprise : non fonctionnels et hors prototype.

## Suites possibles (ordre demandé)

1. Vérification des diplômes par QR code officiel.
2. Messagerie réelle entre acteurs.
3. Matching selon des critères pondérés.
4. Application mobile.
5. Passerelle officielle PROGRES, uniquement après les autorisations nécessaires.
