# Sécurité — Campus Travail

## Ce qui est en place
- **Site public (Vercel)** : en-têtes CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP/CORP (voir `vercel.json`). HTTPS imposé par Vercel.
- **Application Spring** : CSRF actif, mots de passe BCrypt, requêtes JPA paramétrées, cookies de session HttpOnly + Secure + SameSite=Lax, fixation de session bloquée, limitation des tentatives de connexion (5 échecs / 15 min par IP+e-mail), en-têtes de sécurité, erreurs sans détails techniques, téléversement de CV limité (2 Mo, signature PDF vérifiée, stockage privé hors dossier web).
- **Comptes de démonstration** : désactivés par défaut. En local uniquement : `APP_DEMO_DATA_ENABLED=true` (et `SESSION_COOKIE_SECURE=false` si le navigateur refuse le cookie sur http).
- **Dépendances** : Dependabot (Maven + GitHub Actions) ouvre des demandes de mise à jour chaque semaine.

## À faire côté comptes (non automatisable depuis le code)
- Activer l'authentification à deux facteurs sur GitHub, Vercel, Render et le registrar du domaine.
- Activer « Secret scanning » et « Push protection » dans GitHub › Settings › Code security.
- Garder les secrets (DB_URL, DB_PASSWORD…) uniquement dans les variables d'environnement.
- Placer un WAF/CDN devant l'API Spring si elle est exposée au public (Vercel Firewall ou Cloudflare) et activer DNSSEC sur le domaine.
- Sauvegardes chiffrées et testées de la base PostgreSQL.

## Signaler une faille
Écrire au responsable du projet en privé (ne pas ouvrir de ticket public).
