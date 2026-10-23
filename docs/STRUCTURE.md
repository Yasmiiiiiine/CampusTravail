# Organisation du projet Campus Travail

Le projet garde la structure Maven standard pour rester ouvrable dans NetBeans et compilable avec Maven. Le site de démonstration publique reste séparé de l'application Spring Boot.

```text
Campus Travail/
├── README.md                    # Présentation, démarrage, sécurité et scénarios
├── pom.xml                      # Dépendances et compilation Java 17
├── Dockerfile.vercel            # Image de l'application Spring Boot
├── vercel.json                  # Réglages Vercel à la racine
├── serve-preview.ps1            # Aperçu local Windows du site statique
├── docs/
│   ├── DEPLOIEMENT-VERCEL-WINDOWS.md
│   └── STRUCTURE.md
├── src/
│   ├── main/java/dz/campustravail/
│   │   ├── controller/          # Routes REST
│   │   ├── dto/                 # Données échangées avec le navigateur
│   │   ├── model/               # Entités JPA
│   │   ├── repository/          # Accès PostgreSQL
│   │   ├── security/            # Connexion, rôles et accès
│   │   └── service/             # Règles métier
│   ├── main/resources/
│   │   ├── application.properties
│   │   ├── schema.sql
│   │   └── static/              # Interface connectée à Spring
│   │       ├── css/
│   │       ├── js/
│   │       └── candidature/     # Assistant étudiant en 7 étapes
│   └── test/                    # Tests du service de candidatures
└── vercel-site/                 # Démo statique publique, sans serveur ni compte
    ├── index.html               # Site d'accueil public
    ├── etudiant.html             # Démonstration publique de l'espace étudiant
    ├── entreprise.html           # Démonstration publique de l'espace entreprise
    ├── universite.html            # Démonstration publique de l'espace université
    ├── style.css, app.js         # Styles et interactions de l'accueil
    ├── student.css, student.js   # Interface et interactions étudiant
    ├── company.css, company.js   # Styles et interactions entreprise
    ├── university.js             # Interactions de l'espace université
    └── spaces.css                # Navigation commune des trois espaces
```

## Quelle version choisir ?

- **Démo accessible publiquement** : déployer `vercel-site` comme dossier racine Vercel. L'accueil s'ouvre à `/`; les trois espaces étudiants, entreprise et université sont à `/etudiant.html`, `/entreprise.html` et `/universite.html`.
- Un menu commun permet de passer d'un espace à l'autre. Les filtres, offres, validations et changements de statut restent simulés dans le navigateur.
- **Application complète connectée** : ouvrir ce dossier dans NetBeans ou Maven et lancer Spring Boot avec PostgreSQL. Les pages sont sous `src/main/resources/static/` et les API sous `src/main/java/dz/campustravail/controller/`.

Les chemins d'exécution sont gardés à leurs emplacements standards. Les dossiers `target/`, `uploads/`, `.vercel/` et les secrets ne doivent pas être ajoutés au dépôt Git.
