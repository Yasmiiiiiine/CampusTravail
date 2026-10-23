# Publier Campus Travail sur Vercel depuis Windows

Le dépôt propose deux déploiements distincts. La démo publique est la plus simple et fonctionne sans serveur ni base. Le serveur Spring Boot complet utilise une base PostgreSQL externe persistante.

## 1. Préparer le dépôt GitHub

1. Créer un dépôt vide dans GitHub, par exemple `campus-travail`. Ne pas ajouter de README depuis GitHub si le dossier contient déjà le sien.
2. Dans l'Explorateur de fichiers, ouvrir le dossier **Campus Travail**, puis cliquer dans la barre d'adresse, taper `powershell` et appuyer sur Entrée.
3. Initialiser le dépôt et envoyer le code (remplacer l'URL par celle du dépôt que GitHub affiche) :

```powershell
git init -b main
git add .
git commit -m "Préparer Campus Travail pour Vercel"
git remote add origin https://github.com/VOTRE-NOM/campus-travail.git
git push -u origin main
```

Si Git demande une identité, configurer seulement le nom et courriel Git de l'auteur avec `git config --global user.name "Votre nom"` et `git config --global user.email "votre-courriel"`. GitHub ouvrira sa propre procédure de connexion. Ne colle jamais de mot de passe, jeton ou clé privée dans ce projet.

## 2. Créer PostgreSQL

Créer une base PostgreSQL persistante auprès d'un service compatible. Recopier uniquement les paramètres fournis par ce service dans Vercel (pas dans un fichier du dépôt) :

- `DB_URL` : une URL JDBC, par exemple `jdbc:postgresql://hôte:5432/nom_base?sslmode=require` (l'hôte, la base et les paramètres TLS dépendent du fournisseur).
- `DB_USER` : utilisateur de la base.
- `DB_PASSWORD` : mot de passe de la base.

Le compte de base doit pouvoir créer et modifier les tables. Au premier démarrage, Hibernate crée/actualise le schéma et le jeu de démonstration fictif est inséré automatiquement.

## 3. Publier la démo publique (sans base)

1. Dans Vercel, cliquer **Add New → Project** puis importer le dépôt GitHub.
2. Dans **Root Directory**, choisir `vercel-site` (cocher **Include source files outside of the Root Directory** uniquement si Vercel le demande; ce dossier est autonome).
3. Choisir le framework **Other**, laisser les commandes de build et d'installation vides, puis cliquer **Deploy**.
4. Vercel fournit une URL `https://…vercel.app`. Tu peux la partager; les personnes peuvent filtrer les offres et essayer des candidatures fictives. L'état de la simulation reste dans le navigateur de chaque visiteur.
5. Les espaces de démonstration, sans compte et sans données réelles, seront accessibles à `/etudiant.html`, `/entreprise.html` et `/universite.html` sur le domaine Vercel. Chaque espace contient un menu pour passer aux deux autres.

## 4. Publier ensuite le serveur Java complet (base nécessaire)

1. Refaire **Add New → Project** avec le même dépôt GitHub, pour avoir un deuxième projet Vercel.
2. Garder le dossier racine du dépôt comme **Root Directory**. Le fichier `Dockerfile.vercel` compile Java/Maven; aucun `npm install` n'est nécessaire.
3. Dans **Settings → Environment Variables**, ajouter `DB_URL`, `DB_USER` et `DB_PASSWORD` pour **Production**. Les ajouter aussi à **Preview** si tu veux tester chaque branche avec une base distincte.
4. Cliquer sur **Deploy**. À la fin, Vercel montre une nouvelle URL publique. Cette version active aussi les pages Java protégées par connexion.

## À savoir avant le partage

- La maquette de `vercel-site` est publique et n'a pas de comptes. Les espaces de l'application Java complète demandent une session.
- Les comptes de démonstration et leur mot de passe figurent dans `README.md` et sont donc publics : réserve-les uniquement à la démonstration.
- Le CV est stocké sur le disque du conteneur, qui peut être remplacé lors d'un déploiement. Ce stockage n'est pas durable sur Vercel : n'utilise aucun CV réel avant de le remplacer par un stockage privé persistant.
- Ne publie jamais des données réelles, ni des secrets de connexion. L'intégration PROGRES, le courriel réel, le paiement et les abonnements restent hors prototype.
- Une publication GitHub/Vercel exige tes comptes. Seul le déploiement Spring Boot exige les paramètres de la base; le dossier local ne peut pas générer seul un lien public.

