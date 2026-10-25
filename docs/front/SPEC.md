# Spec du front — comment c'est construit

Vue d'ensemble du front pour s'y retrouver vite. Le détail est ailleurs : décisions et modèle de données dans [ARCHITECTURE.md](../ARCHITECTURE.md), écrans dans [design/SPECS.md](../../design/SPECS.md), avancement dans [ETAPES.md](ETAPES.md).

## En une phrase

Une appli Ionic + Angular qui affiche les tâches **d'un jour sélectionné**. Elle lit et écrit ses données **uniquement via un store à signaux**, et le store passe **uniquement par `TaskRepository`**.

## Les couches

```
Page (routée)            day.page           assemble les composants, lit le store
   │
Composants               day-header, week-strip, progress-card, task-card…
   │                     affichage seul : inputs en entrée, outputs pour les actions
   │
TaskStore (signals)      jour sélectionné, éléments du jour, progression, mode réorganisation
   │                     la logique métier vit ici ou dans des fonctions pures (utils/)
   │
TaskRepository           interface : la seule couture avec les données
   ├─ données fictives       M2
   ├─ LocalTaskRepository    IndexedDB, M3
   └─ HttpTaskRepository     back Spring Boot, phase 2
```

| Couche | Fait | Ne fait pas |
|---|---|---|
| Page | Branche le store sur les composants | De la logique métier |
| Composant | Affiche ses inputs, formate (pipe `date`…), émet des événements | Appeler le store ou le repository directement* |
| Store | Garde l'état, l'expose en `computed`, appelle le repository | Connaître IndexedDB ou HTTP |
| Repository | Lit et écrit les données | Connaître l'UI |

\* Exception possible pour les feuilles (`ion-modal`), qui sont des mini-pages.

## Deux exemples de flux

**Changer de jour** : clic sur un jour du bandeau → `week-strip` émet la date → la page appelle `store.selectDay(date)` → le signal `selectedDay` change → l'en-tête, la carte de progression et la liste se mettent à jour d'eux-mêmes.

**Cocher une tâche** : clic sur la case → `task-card` émet → `store.toggle(ref)` met à jour l'état tout de suite, puis l'enregistre via le repository → la carte et l'anneau suivent.

## Dates

- Une date de tâche est **toujours** une chaîne `YYYY-MM-DD` locale, dans l'état comme en input de composant.
- Calculs (conversion, ajout de jours) : `core/utils/date.utils.ts`.
- Affichage : pipe `date` d'Angular, qui suit la locale `fr-FR` déclarée dans `main.ts`.

## Dossiers

```
front/src/
├─ theme/variables.scss       valeurs du thème (couleurs, rayons, tailles)
├─ global.css                 Ionic + Tailwind ; expose le thème en classes (@theme)
└─ app/
   ├─ app.routes.ts           / → /tasks (lazy)
   ├─ core/                   transverse : constants/, utils/, services/ (SheetService), components/ (sheet-header)
   └─ features/tasks/         tout ce qui est propre à la todolist
      ├─ tasks.routes.ts      /tasks/day
      ├─ pages/               day ; edit-task
      ├─ components/          day-header, week-strip, progress-card, task-card, task-form
      ├─ directives/          day-swipe (balayage entre les jours)
      ├─ model/               types (M2, complétés en M3)
      ├─ constants/           catégories, priorités…
      ├─ state/               TaskStore (M2)
      ├─ data/                TaskRepository + implémentations (M3)
      ├─ sheets/              nouvelle tâche (M4), calendrier (M5), réutiliser (M6)
      └─ utils/               fonctions pures : occurrences du jour, progression…
```

Ce qui est marqué d'un jalon n'existe pas encore.

## Roadmap du front

| Jalon | Ce que ça apporte |
|---|---|
| M2 | Écran « Aujourd'hui » complet avec données fictives : en-tête, bandeau, progression, liste, cocher |
| M3 | Vraies données : types, `TaskRepository`, IndexedDB, store branché |
| M4 | Créer, modifier, supprimer une tâche ponctuelle (feuille + page) |
| M5 | Calendrier « Choisir un jour », relié à l'en-tête et au bandeau |
| M6 | Réutiliser et dupliquer une tâche *(mis de côté)* |
| M7 | Tâches hebdomadaires : occurrences calculées + exceptions |
| M8 | Réorganiser la liste du jour |
| M9 | Recherche et filtre *(mis de côté)* |
| M10 | PWA : installation, mise à jour, déploiement |

Détail et état de chaque étape : [ETAPES.md](ETAPES.md).
