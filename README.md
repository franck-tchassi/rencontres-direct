# Vidsnap — application Next.js

Vidsnap est une application web Next.js (App Router) orientée petites annonces et chat en temps réel. Elle inclut :

- Authentification via next-auth
- Backend API (routes app/api)
- Stockage et ORM avec Prisma
- Uploads gérés par Uploadthing
- Chat temps réel via Socket.IO
- Client riche React + TanStack Query pour le fetching et le cache

Ce README explique comment lancer, développer et déployer l'application ainsi que les points d'architecture importants.

## Table des matières

1. [Prérequis](#pré-requis)
2. [Installation & exécution locale](#installation--exécution-locale)
3. [Variables d'environnement](#variables-denvironnement)
4. [Scripts utiles](#scripts-utiles)
5. [Base de données & Prisma](#base-de-données--prisma)
6. [Fonctionnalités principales](#fonctionnalités-principales)
7. [Structure du projet](#structure-du-projet)
8. [Endpoints API importants](#endpoints-api-importants)
9. [Dépannage rapide](#dépannage-rapide)
10. [Contribuer](#contribuer)

## Pré-requis

- Node.js (>= 18 recommandé)
- npm ou pnpm/yarn
- Une base de données compatible (ex : PostgreSQL, MySQL ou MongoDB selon la configuration Prisma)
- Compte SMTP pour l'envoi d'e-mails (optionnel pour fonctionnalités d'email)

## Installation & exécution locale

1. Clonez le dépôt et installez les dépendances :

```cmd
cd vidsnap
npm install
```

2. Créez un fichier `.env` à la racine (voir la section Variables d'environnement).

3. Lancer le serveur de développement (ce script exécute `prisma generate` avant Next.js) :

```cmd
npm run dev
```

Pour lancer le serveur WebSocket local (optionnel, utilisé pour le chat en développement) :

```cmd
npm run dev:socket
```

Ensuite ouvrez http://localhost:3000

## Variables d'environnement

Créez un fichier `.env` contenant au minimum :

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/vidsnap
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<votre_secret_nextauth>
NEXT_PUBLIC_WS_SERVER=http://localhost:3000

# Upload / stockage
UPLOADTHING_KEY=<clé_uploadthing>

# SMTP (optionnel)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
EMAIL_FROM="Vidsnap <noreply@monsite.com>"

# Clés publiques / autres
NEXT_PUBLIC_SOME_KEY=...
```

Remarque : adaptez `DATABASE_URL` à votre SGBD (Postgres, MySQL, MongoDB selon `prisma/schema.prisma`).

## Scripts utiles

- `npm run dev` — Démarrage en mode développement (exécute `prisma generate` puis next dev)
- `npm run dev:socket` — Démarrer le serveur socket local (utilise `ts-node` et `server.mts`)
- `npm run build` — Construire l'application pour la production
- `npm run start` — Lancer l'application en production
- `npm run lint` — Linter le code

## Base de données & Prisma

Le projet utilise Prisma comme ORM. Commandes fréquemment utilisées :

```cmd
npx prisma generate        # Générer le client Prisma
npx prisma migrate dev     # Créer / appliquer une migration en dev
npx prisma db push         # Pousser le schéma (sans migration)
npx prisma studio          # Ouvrir Prisma Studio
```

Note : le script `npm run dev` lance déjà `prisma generate` automatiquement.

## Fonctionnalités principales

- Authentification et sessions : `next-auth` avec adapter Prisma
- Gestion d'annonces : création, modification, suppression
- Chat en temps réel : Socket.IO (client + serveur), rooms par annonce
- Upload d'images/fichiers : Uploadthing
- Notifications et messages non lus (polling via TanStack Query)
- Localisation / i18n (présence d'un répertoire `locales`)

## Structure du projet (extraits importants)

- `app/` — routes Next.js (App Router)
  - `[locale]/(protedid)/annonces/` — pages et composants du module annonces
  - `api/` — routes API (ex: `api/ads`, `api/chat`, `api/messages`, `api/user`, ...)
- `src/components/` — composants réutilisables (UI, layout, modals)
- `src/lib/` — utilitaires (auth, prisma client, upload helpers)
- `src/hooks/` — hooks React (ex : `useUserData`, `useSubscription`)
- `prisma/` — schéma Prisma

## Endpoints API importants

Exemples d'endpoints présents dans le projet :

- `GET /api/ads` — récupérer annonces
- `GET /api/ads/:id` — récupérer une annonce
- `POST /api/ads` — créer une annonce
- `DELETE /api/ads/:id` — supprimer une annonce
- `POST /api/chat/rooms` — créer / récupérer une room de chat pour une annonce
- `GET /api/chat/rooms/:roomId` — charger les détails et messages d'une room
- `POST /api/messages/notifications` — notifications de messages
- `POST /api/contact` — envoyer un message email vers le propriétaire d'une annonce
- `POST /api/upload` ou routes Uploadthing — upload de fichiers

Consultez le dossier `app/api` pour la liste complète et la logique de chaque route.

## Client : TanStack Query

Le client utilise `@tanstack/react-query` pour :

- gérer le cache des données (annonces, chat rooms, notifications)
- effectuer des préfetches (amélioration UX lors de la navigation vers le chat)
- invalider / rafraîchir le cache après actions (ex : création ou suppression d'annonce)

Conseil : placez un `QueryClientProvider` dans vos providers (`app/[locale]/providers.tsx`) pour fournir le cache à toute l'application.

## Temps réel — Socket.IO

- Le chat s'appuie sur Socket.IO. En développement, vous pouvez lancer le serveur socket via `npm run dev:socket`.
- Le client se connecte en parallèle au chargement de la room pour réduire le délai d'affichage des messages.

## Débogage & dépannage rapide

- Si vous voyez `0 annonces` avant le chargement : migrer les fetchs manuels vers React Query ou afficher un skeleton pendant `isLoading` (déjà appliqué pour la page profil).
- Problèmes Prisma : exécutez `npx prisma generate` puis `npx prisma migrate dev`.
- Erreurs d'upload : vérifiez vos clés Uploadthing et la configuration CORS.
- Chat lent : vérifiez `NEXT_PUBLIC_WS_SERVER` et que `npm run dev:socket` est actif si vous utilisez le serveur local.

## Tests et qualité

- Lint : `npm run lint`
- Ajouter des tests unitaires/intégration selon vos besoins (framework non inclus par défaut).

## Contribuer

Contributions bienvenues : ouvrez une issue ou une PR. Respectez les règles suivantes :

- Créez une branche dédiée pour votre feature/bugfix
- Écrivez des messages de commit clairs
- Testez localement vos changements

## Licence

Ajoutez ici la licence de votre projet (ex: MIT) si vous souhaitez en publier une.

## Contact

Pour toute question sur le code : ajoutez une issue dans le dépôt ou contactez l'équipe de développement.

---

Si vous souhaitez, je peux :

- compléter automatiquement la liste des variables d'environnement en scannant les `src/lib` et `app/api` pour les clés exactes,
- générer un guide de déploiement détaillé (Vercel / Docker / Azure),
- ou transformer ce README en une page `docs/` plus complète.

Dites-moi ce que vous préférez.
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
