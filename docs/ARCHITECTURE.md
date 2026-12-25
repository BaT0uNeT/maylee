# Architecture — Todolist

Vue d'ensemble du projet. Le détail de chaque partie est dans sa spec : front des tâches [front/SPEC.md](front/SPEC.md), Courses [shopping/SPEC.md](shopping/SPEC.md), back des recettes [back/SPEC.md](back/SPEC.md). Les décisions sont dans [DECISIONS.md](DECISIONS.md).

## Vue d'ensemble

```
┌──────────────────────────── Front (Ionic + Angular) ───────────────────────────────────┐
│                                                                                        │
│  Coquille (shell)         ->  thème, en-tête, navigation, menu des modules (D19)       │
│                                                                                        │
│  features/tasks           ->  écrans, composants, store de la todolist                │
│       │                                                                                │
│       ▼                                                                                │
│  TaskRepository (interface)                                                            │
│       ├── LocalTaskRepository   (IndexedDB)   <- phase 1                              │
│       └── HttpTaskRepository    (API REST)    <- phase 2                              │
│                                                                                        │
│  features/shopping        ->  liste de courses et recettes de la semaine (API)        │
└────────────────────────────────────────────────────────────────────────────────────────┘
                                         │ (recettes, liste de courses, puis phase 2)
                                         ▼
                        Back Spring Boot : maylee-api (monolithe modulaire)
                           module recipes | (tasks) | (chat)
                                         ▲
                                         │ Kafka (D18)
                        workers des recettes : fetcher, extractor, generator, price-history
```

## Principes

1. **Un seul front, un seul back**, découpés en **modules** (monolithe modulaire). Pas de microservices, sauf les workers Kafka des recettes (D18).
2. Côté front, chaque module est un **dossier `features/<nom>`** avec ses routes **chargées à la demande** (lazy loading) et sa propre navigation. Modules : `tasks`, et `shopping` en cours ([shopping/SPEC.md](shopping/SPEC.md)).
3. **Le `TaskRepository` est la seule couture** entre l'UI et les données. Les composants et le store **ne connaissent jamais** IndexedDB ni HTTP. C'est ce qui permettra de brancher l'API Spring Boot sans réécrire les écrans.
4. **Un store à signaux** (`TaskStore`, service `providedIn: 'root'` ou fourni par la feature) expose l'état aux composants : tâches du jour sélectionné, jour sélectionné, mode réorganisation, progression, etc. Les composants lisent des `computed`, ils n'appellent pas le repository directement.
5. **Les modules ne communiquent que par des interfaces** (et jamais en important les internes d'un autre module). Cette règle vaut déjà pour le front et vaudra pour le back.

## Évolution prévue (ne pas implémenter maintenant, mais ne pas l'empêcher)

- **Coquille de l'appli** : chaque module aura sa **propre barre d'onglets**. Garder la navigation de `tasks` **autonome** (ses propres routes enfants).
- **Back** : voir « Phase 2 : le back-end » plus bas.

## Structure du dépôt

```
todo-list/
├─ CLAUDE.md          règles de travail pour Claude Code
├─ docs/              cette documentation
│  ├─ README.md       présentation, périmètre, stack, commandes
│  ├─ ARCHITECTURE.md ce document
│  ├─ DECISIONS.md    toutes les décisions
│  ├─ ROADMAP.md      jalons des trois parties, questions ouvertes
│  ├─ front/          SPEC.md (construction), ETAPES.md (avancement)
│  ├─ shopping/       SPEC.md, ETAPES.md
│  └─ back/           SPEC.md, ETAPES.md
├─ design/            maquette (tokens, écrans, specs) ; Courses dans design/shopping/
├─ front/             application Ionic + Angular (dossiers : front/SPEC.md)
├─ back/              back des recettes : Maven multi-module (modules : back/SPEC.md)
├─ launcher/          lanceur Windows des services en local (C# / WPF)
└─ learning/          notes personnelles de Liam (non versionnées)
```

## Phase 2 : le back-end

> Hors périmètre actuel pour les tâches ; documenté pour que la phase 1 ne l'empêche pas. Le back des recettes, lui, existe déjà (D18, [back/SPEC.md](back/SPEC.md)).

- **Technologie** : **Spring Boot** (stack maîtrisée par Liam). Monolithe **modulaire** : un package par domaine (`recipes` déjà, `tasks` ensuite, `chat` plus tard), **une seule base**, **une seule authentification**.
- **Contrat** : API REST. L'implémentation `HttpTaskRepository` remplace `LocalTaskRepository` derrière la même interface `TaskRepository`.
- **Fonctions attendues** : authentification (les utilisateurs sont quelques personnes de confiance), **synchronisation** entre appareils, **rappels par push web**, sauvegarde des données.
- **À trancher le moment venu** : modèle d'authentification (un autre projet de Liam utilise « choisir son nom au lancement », sans mot de passe ; pour la todolist partagée entre quelques personnes, ce modèle est-il acceptable ?), stratégie de synchronisation (hors-ligne d'abord, résolution de conflits), hébergement.

## Glossaire

| Terme | Sens dans ce projet |
|---|---|
| **Occurrence** | Une instance, à une date donnée, d'une tâche répétée. |
| **Modèle (template)** | Le « patron » d'une tâche répétée (titre, jours de la semaine…). |
| **Override** | Exception stockée pour une occurrence précise (cochée, modifiée, supprimée, réordonnée). |
| **Élément du jour (`DayItem`)** | Vue unifiée affichée dans la liste : tâche ponctuelle ou occurrence. |
| **Feuille (sheet)** | Panneau qui monte du bas de l'écran (`ion-modal` à breakpoints). |
| **Coquille (shell)** | Le cadre de l'appli (thème, navigation, menu des modules) qui contient les modules. |
| **Monolithe modulaire** | Une seule application découpée en modules internes aux frontières nettes. |
| **PWA** | Application web installable, avec service worker et fonctionnement hors-ligne. |
| **FAB** | Bouton d'action flottant (ici, le bouton d'ajout corail). |
| **Worker** | Programme du back des recettes qui lit et écrit des topics Kafka (fetcher, extractor, generator, price-history). |
