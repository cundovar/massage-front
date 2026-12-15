# Serveur MCP du site de massages

Donne à une IA (Claude, ChatGPT…) les mêmes possibilités que le back-office : pages et menu, soins et tarifs,
réglages, médiathèque, demandes de réservation, et le page builder.

Pour le page builder, le serveur fait tourner GrapesJS sans interface, avec les plugins et les blocs de
`src/components/admin/page-builder/` : un projet modifié ici s'ouvre tel quel dans l'éditeur du back-office.

```
IA + MCP ──┐
           ├─▶ API Symfony ──▶ versions : brouillon / en ligne / archives
Éditeur ───┘                      │
                    site public ◀─┴─▶ /apercu/<jeton>/<page> ◀── captures Playwright
```

L'IA travaille dans un brouillon, le vérifie sur l'aperçu rendu par Next.js (capture et contrôles), puis le met
en ligne avec `builder_publier`. La version en ligne précédente devient une archive, que l'on peut restaurer.

## Prérequis

- API Symfony avec les versions (`/api/admin/site-builder/versions`, migration `Version20261215200000`).
- Site Next.js avec la route `/apercu/[token]/[slug]`.
- Un compte back-office réservé au serveur :
  `php bin/console app:backoffice:user:create mcp@… "Assistant IA" --role=admin`
  Les versions créées par l'IA portent cet auteur.

## Lancer en local

```bash
cd mcp
cp .env.example .env   # puis remplir
npm install
npx playwright install chromium
node --env-file=.env --import tsx src/server.ts
npm test
```

## Déployer (Docker)

Depuis la racine du dépôt :

```bash
docker build -f mcp/Dockerfile -t massage-mcp .
docker run -d --name massage-mcp --env-file mcp/.env -p 127.0.0.1:3100:3000 massage-mcp
```

Avec Coolify : application « Dockerfile », répertoire de base `/`, Dockerfile `mcp/Dockerfile`, port 3000,
variables de `.env.example`.

## Connecter l'IA

Adresse du connecteur : `https://<domaine>/<MCP_SECRET>/mcp` (ou `https://<domaine>/mcp` avec l'en-tête
`Authorization: Bearer <MCP_SECRET>`). Cette adresse donne accès au back-office : elle se garde comme un mot de passe.

## Outils

| Domaine | Outils |
| --- | --- |
| Pages et menu | `lister_pages`, `voir_page`, `creer_page`, `modifier_page`, `supprimer_page` |
| Blocs de l'ancien éditeur | `lister_types_sections`, `creer_section`, `modifier_section`, `supprimer_section` |
| Soins et tarifs | `lister_soins`, `creer_soin`, `modifier_soin`, `supprimer_soin` |
| Réglages | `voir_reglages`, `modifier_reglages` |
| Médiathèque | `lister_medias`, `importer_media`, `modifier_media`, `supprimer_media` |
| Réservations | `lister_reservations`, `voir_reservation`, `modifier_reservation` |
| Page builder | `builder_ouvrir`, `builder_html`, `builder_blocs`, `builder_modifier`, `builder_versions`, `builder_capturer`, `builder_publier`, `builder_supprimer_version` |

Le compte et le mot de passe du back-office ne sont pas modifiables par le serveur.

## Limites connues

- Les outils hors page builder (soins, réglages, blocs de l'ancien éditeur) modifient le site tout de suite, comme le back-office : seules les pages du page builder passent par un brouillon.
- Restaurer une archive ne retire pas les pages mises en ligne après elle.
- Un brouillon créé avant une modification du site est signalé « stale » ; le publier demande `forcer`.
