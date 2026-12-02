# Plokédex

Un Pokédex mobile avec création d'équipes et **analyse de leurs forces et faiblesses**, construit avec React, TypeScript, Ionic et Capacitor, et déployable sur Android.

<!-- Ajouter ici 2 ou 3 captures d'écran (liste, fiche détail, analyse d'équipe) : ![Liste](docs/liste.png) -->

## Fonctionnalités

- **Pokédex** de 1025 Pokémon : recherche par nom, filtres par types (monotype / multitype), génération et stade d'évolution, pagination.
- **Fiche détail** : sprites, statistiques, talents, lignée d'évolution, formes alternatives, attaques (détails chargés à l'ouverture), cri du Pokémon.
- **Équipes** : création, modification, suppression, génération aléatoire. 6 Pokémon maximum, sans doublon. Les équipes sont sauvegardées sur l'appareil (`localStorage`).
- **Analyse d'équipe** : pour chaque équipe, les types auxquels elle est vulnérable, ceux qu'elle résiste ou ignore, les types qu'elle touche en super efficace, et un tableau détaillé par type d'attaque.
- Chargements fluides : skeletons, indicateurs de progression, messages d'erreur avec bouton « Retry ».

## Stack

| Domaine | Choix |
| --- | --- |
| UI | React 19, Ionic React 8 |
| Langage | TypeScript (mode strict) |
| Build | Vite 5 |
| Mobile | Capacitor 8 (Android) |
| Données | [PokéAPI](https://pokeapi.co/) via `pokenode-ts` |
| Tests | Vitest, Testing Library |
| Qualité | ESLint, GitHub Actions (lint, tests, build) |

## Lancer le projet

Prérequis : Node.js 20 ou plus.

```bash
npm install
npm run dev        # serveur de développement sur http://localhost:5173
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm test` | lance tous les tests une fois |
| `npm run test.unit` | tests en mode watch |
| `npm run lint` | vérifie le code avec ESLint |
| `npm run typecheck` | vérifie les types TypeScript |
| `npm run build` | build de production dans `dist/` |

### Sur Android

```bash
npm run build
npx cap add android   # une seule fois
npx cap sync android
npx cap open android  # ouvre Android Studio pour lancer sur un appareil
```

## Architecture

```
src/
├── api/          accès à PokéAPI (cache, déduplication des requêtes)
├── lib/          logique pure et testée : tableau des types, filtres, règles d'équipe, stockage
├── hooks/        logique React réutilisable (useTeams, usePokemonDetail, useFilteredPokemons...)
├── components/   composants d'interface (Card, TeamCoverage, panneaux de la fiche détail...)
├── pages/        écrans : Home, Teams, Detail
└── types/        types partagés
```

Le principe : les pages ne contiennent presque que de l'affichage. Les règles métier (limite de 6 Pokémon, calcul des faiblesses, filtres) vivent dans `lib/`, sans dépendance à React ni au réseau, ce qui les rend simples à tester.

## Choix techniques

- **Performance réseau.** Les types de tous les Pokémon sont récupérés avec 18 requêtes (une par type) au lieu d'environ 1000 (une par Pokémon). Même principe pour les générations (9 requêtes). Les données d'évolution, plus coûteuses, ne sont chargées que si le filtre correspondant est activé, par lots et avec une barre de progression.
- **Cache.** `pokenode-ts` met en cache les réponses HTTP en mémoire ; une couche de mémoïsation dédoublonne en plus les requêtes simultanées. La liste des Pokémon est conservée dans le `localStorage` pour un démarrage quasi instantané.
- **Rendu.** Pages chargées à la demande (`React.lazy`), cartes mémoïsées, 20 éléments rendus par page, images en chargement différé avec dimensions réservées pour éviter les sauts de mise en page, détails des attaques chargés seulement à l'ouverture.
- **Analyse d'équipe.** Le tableau d'efficacité des 18 types est codé dans `lib/typeChart.ts` plutôt que récupéré par l'API : le calcul est instantané, fonctionne hors ligne et se teste sans réseau.
- **Robustesse.** Les données sauvegardées sont validées à la lecture : un `localStorage` corrompu ne fait pas planter l'application.

## Tests

```bash
npm test
```

76 tests répartis en 14 fichiers :

- **Logique pure** (`lib/`) : efficacité des types et couverture d'équipe, filtres, règles d'équipe, mélange aléatoire, parsing des URLs, stockage, concurrence des requêtes.
- **Hook** `useTeams` : création, modification, suppression, persistance.
- **Composants** : `Card`, `TeamCoverage`.
- **Parcours utilisateur** (`pages/Teams.test.tsx`) : création d'une équipe, affichage de l'analyse, avec l'API simulée.

## Limites et pistes d'amélioration

- L'interface est en anglais ; l'ajout de l'internationalisation (`react-i18next`) reste à faire.
- Les équipes sont stockées localement, sans compte ni synchronisation.
- L'analyse d'équipe prend en compte les types des Pokémon, mais pas leurs talents (par exemple Lévitation) ni leurs attaques.
- La génération d'équipe aléatoire ne choisit pas d'attaques : les Pokémon sont tirés au hasard, sans cohérence de rôle.
- Aucun test de bout en bout (navigateur réel) pour l'instant.
