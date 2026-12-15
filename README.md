# SymbolRush

Deux cartes, un seul symbole en commun : trouve-le le plus vite possible.

## Lancer le projet

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # règles du jeu
npm run lint
npm run build
```

En production, définis `NEXT_PUBLIC_SITE_URL` (ex. `https://symbolrush.fr`) pour que les aperçus
de lien pointent vers la bonne adresse. Sur Vercel, elle est détectée automatiquement.

## Organisation

- `src/game/` : règles en JavaScript pur, sans React (testées dans `tests/`)
  - `deck.js` : génération et mise en page des cartes
  - `solo.js` : Rush, Sprint, Défi du jour, Partie libre
  - `table.js` : Arène et Duel
  - `modes.js` : réglages des modes, paliers du Rush, niveau des robots
  - `packs.js` : packs de symboles (57 symboles minimum chacun)
  - `progress.js` : expérience, badges, records, série quotidienne
  - `challenge.js` : liens de défi et textes de partage
- `src/components/` : `home/` (accueil), `play/` (parties et résultats), `ui/` (briques communes)
- `src/hooks/` : boucle de jeu, sons, sauvegarde

Il n'y a pas de serveur : la progression est gardée dans le navigateur, et les défis tiennent
entièrement dans leur lien.

## À savoir

- Le nombre de symboles par carte doit être un nombre premier + 1 (3, 4, 6, 8, 12, 14, 18, 20).
  Sinon, deux cartes peuvent avoir zéro ou plusieurs symboles communs.
- Modifier `packs.js`, `deck.js` ou `rng.js` change les cartes du Défi du jour et des liens déjà envoyés.
