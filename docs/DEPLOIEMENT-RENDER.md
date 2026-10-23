# Déployer Campus Travail sur Render (serveur Java + PostgreSQL)

Le fichier `render.yaml` à la racine est un **Blueprint Render** : il crée automatiquement le serveur Spring Boot **et** la base PostgreSQL, avec les variables d'environnement déjà connectées (URL JDBC, utilisateur, mot de passe).

## Étapes (environ 15 minutes)

1. Créer un compte gratuit sur [render.com](https://render.com) (connexion avec GitHub recommandée).
2. Autoriser Render à accéder au dépôt `Yasmiiiiiine/CampusTravail`.
3. Dans le tableau de bord : **New + → Blueprint**, choisir le dépôt `CampusTravail`.
   Render lit `render.yaml` et affiche les ressources à créer : `campus-travail-api` (web) + `campus-travail-db` (PostgreSQL).
4. Cliquer **Apply**. Le premier build compile Maven côté Render (5 à 10 minutes).
5. À la fin, Render affiche l'URL publique du serveur, par exemple `https://campus-travail-api.onrender.com`.
   - Page d'accueil du serveur : la démonstration web.
   - Application complète (avec comptes) : `/login.html`.

## À savoir

- **Plan gratuit Render** : le serveur se met en veille après 15 minutes sans visite (première requête suivante plus lente, ~30 s). La base PostgreSQL gratuite expire après 30 jours ; recréez-la ou passez à un plan payant ensuite.
- **Comptes de démonstration** : voir `README.md` (réservés à la démonstration, jamais de données réelles).
- Chaque `git push` sur `main` déclenche un redéploiement automatique.

## Déploiement du site public sur Vercel (sans base)

1. Créer un compte sur [vercel.com](https://vercel.com) (connexion GitHub).
2. **Add New → Project → Import** le dépôt `Yasmiiiiiine/CampusTravail`.
3. **Root Directory** : `vercel-site`. Framework : **Other**. Build/install : laisser vide.
4. **Deploy** → URL publique `https://…vercel.app`.

Le site public est la démonstration interactive (données dans le navigateur) ; le serveur Render est l'application complète (comptes, candidatures, base PostgreSQL).
