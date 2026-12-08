# Spec du front — comment c'est construit

Comment le front des tâches est construit : couches, flux, modèle de données, règles métier, conventions. Ailleurs : vue d'ensemble du projet dans [ARCHITECTURE.md](../ARCHITECTURE.md), décisions dans [DECISIONS.md](../DECISIONS.md), écrans dans [design/SPECS.md](../../design/SPECS.md), avancement dans [ETAPES.md](ETAPES.md). Le module Courses a sa propre spec : [shopping/SPEC.md](../shopping/SPEC.md).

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

Ce qui est marqué d'un jalon n'existe pas encore. L'important est la séparation `model` / `data` / `state` / UI et le fait que **tout ce qui est propre à la todolist vit sous `features/tasks`**.

---

## Interface du repository (esquisse, à affiner au jalon M3)

```ts
export interface TaskRepository {
  /** Éléments affichables pour un jour : tâches ponctuelles + occurrences calculées, overrides appliqués, triés. */
  listForDay(date: IsoDate): Promise<DayItem[]>;

  /** Jours (d'un mois donné) qui contiennent au moins un élément, pour les points du calendrier. */
  datesWithItems(month: IsoMonth): Promise<IsoDate[]>;

  createTask(input: NewTaskInput): Promise<void>;          // ponctuelle ou répétée (selon input.recurrence)
  updateOccurrence(ref: ItemRef, patch: ItemPatch): Promise<void>; // occurrence seulement
  setDone(ref: ItemRef, done: boolean): Promise<void>;
  deleteOccurrence(ref: ItemRef): Promise<void>;
  reorderDay(date: IsoDate, orderedRefs: ItemRef[]): Promise<void>;

  /** Pour « Réutiliser » : tâches passées récentes, filtrables par texte. */
  listReusable(query?: string): Promise<ReusableTask[]>;
}
```

Les types exacts (`DayItem`, `ItemRef`, `ItemPatch`, `IsoDate`…) sont à définir au jalon M3. Le principe est : **l'UI manipule des « éléments du jour »**, qu'ils viennent d'une tâche ponctuelle ou d'une occurrence d'une tâche répétée.

## Modèle de données

### Principe de la répétition (important)

Comme Liam a choisi de **modifier une occurrence à la fois**, la répétition est modélisée par :

1. un **modèle de tâche répétée** (`RecurringTemplate`) : le « patron » avec ses jours de la semaine ;
2. des **exceptions par date** (`OccurrenceOverride`), créées **seulement quand quelque chose change** pour cette date (case cochée, champ modifié, ordre modifié, occurrence supprimée).

On ne stocke donc **pas** une ligne par occurrence à l'avance. Les occurrences d'un jour sont **calculées** à l'affichage : pour chaque modèle dont `weekdays` contient le jour de la semaine et dont `startDate <= date`, on produit un élément, on lui applique l'éventuel override de cette date, et on écarte celles marquées supprimées.

### Types (esquisse TypeScript)

```ts
/** Date calendaire locale au format ISO, ex. '2026-10-03'. Jamais d'heure UTC ici. */
export type IsoDate = string;
/** Heure locale 'HH:mm'. */
export type Time = string;

/** Catégorie : à terme créée par l'utilisateur ; sa couleur est un emplacement de la palette (1 à 5). */
export interface Category {
  id: string;
  label: string;
  color: 1 | 2 | 3 | 4 | 5;
}
export type Priority = 'high' | 'medium' | 'low';

/** Tâche ponctuelle (non répétée). */
export interface Task {
  id: string;
  title: string;                 // obligatoire
  description?: string;          // max 200 caractères
  date: IsoDate;                 // obligatoire (par défaut : le jour affiché)
  startTime?: Time;              // facultatif
  endTime?: Time;                // facultatif (n'existe pas sans startTime)
  categoryId: string;
  priority: Priority;
  reminder: boolean;             // stocké, mais inactif en phase 1
  done: boolean;
  order: number;                 // position dans la journée
  createdAt: string;             // ISO datetime
}

/** Patron d'une tâche hebdomadaire. */
export interface RecurringTemplate {
  id: string;
  title: string;
  description?: string;
  startDate: IsoDate;            // première date possible
  weekdays: number[];            // 1 = lundi … 7 = dimanche, au moins un
  startTime?: Time;
  endTime?: Time;
  categoryId: string;
  priority: Priority;
  reminder: boolean;
  createdAt: string;
}

/** Exception pour UNE occurrence d'un modèle, à une date donnée. */
export interface OccurrenceOverride {
  templateId: string;
  date: IsoDate;                 // clé composite (templateId, date)
  done?: boolean;
  order?: number;
  deleted?: boolean;             // occurrence supprimée
  // champs modifiables pour cette occurrence uniquement :
  title?: string;
  description?: string;
  startTime?: Time | null;       // null = « retirer l'horaire » pour cette occurrence
  endTime?: Time | null;
  categoryId?: string;
  priority?: Priority;
  reminder?: boolean;
  movedToDate?: IsoDate;         // si l'occurrence est déplacée à un autre jour (à valider au jalon M7)
}

/** Ce que l'UI affiche : une vue unifiée. */
export interface DayItem {
  ref: ItemRef;                  // { kind: 'task', id } | { kind: 'occurrence', templateId, date }
  title: string;
  description?: string;
  date: IsoDate;
  startTime?: Time;
  endTime?: Time;
  categoryId: string;
  priority: Priority;
  reminder: boolean;
  repeats: boolean;              // true si issu d'un modèle (icône « boucle »)
  done: boolean;
  order: number;
}
```

### Règles de tri d'une journée

- L'ordre affiché est celui du champ `order` (manuel). **Pas de tri automatique par heure.**
- Quand l'utilisateur réorganise, on **réécrit l'ordre de tous les éléments du jour** : pour les occurrences sans override, on **crée** l'override avec le nouvel `order`.
- Pour une occurrence sans `order`, la valeur par défaut est à définir au jalon M7 (proposition : après les tâches ponctuelles, dans l'ordre de création du modèle).

### Persistance (IndexedDB)

Magasins (stores) proposés : `tasks` (clé `id`, index `date`), `templates` (clé `id`), `overrides` (clé `[templateId, date]`, index `date`). Prévoir un **numéro de version de schéma** et un chemin de migration dès le départ.

## Règles métier

1. **Une tâche appartient à un jour.** La date est obligatoire (par défaut le jour affiché). L'horaire est **facultatif**.
2. **La répétition est uniquement hebdomadaire**, par jours de la semaine (au moins un). Elle se définit **à la création**.
3. **Toute modification d'une tâche répétée est locale à l'occurrence** (aucune modification de série). Cocher une occurrence ne coche que celle-ci.
4. **Suppression** : supprimer une occurrence = créer un override `deleted`. Supprimer une tâche ponctuelle = la retirer. *(Il n'y a pas encore de moyen d'arrêter une série entière : voir Q2 dans [ROADMAP.md](../ROADMAP.md).)*
5. **Progression du jour** = (éléments cochés) / (éléments du jour). Le pourcentage est arrondi à l'entier.
6. **Réorganisation** : l'ordre est manuel, propre à chaque jour, et persistant.
7. **Pas de tri automatique** par heure, priorité ou catégorie.
8. **Réutiliser** copie les valeurs ; la copie est indépendante.
9. **Rappel** : booléen stocké ; l'effet réel (notification) n'existe qu'en phase 2.
10. **Dates** : toujours des **dates calendaires locales** (`YYYY-MM-DD`), jamais des instants UTC pour les tâches, afin d'éviter les décalages de fuseau/heure d'été.
11. **Texte** : titre obligatoire, description ≤ 200 caractères.

## Conventions de code

- **Angular** : composants **standalone**, `ChangeDetectionStrategy.OnPush`, **signals** (`signal`, `computed`, `effect` avec parcimonie), `inject()` plutôt que l'injection par constructeur, **nouvelle syntaxe de flux de contrôle** (`@if`, `@for`) si la version d'Angular la supporte.
- **Formulaires** : formulaires **réactifs typés** (`FormBuilder`/`FormGroup` typés), comme Liam en a l'habitude.
- **TypeScript** : `strict`, pas de `any`, types explicites sur les frontières (repository, store).
- **Langue** : identifiants de code (classes, variables, fichiers) **en anglais** ; **textes de l'interface en français** ; commentaires **en français**, courts.
- **Styles** : **classes Tailwind** dans les templates en priorité ; SCSS de composant possible mais avec parcimonie. Couleurs, rayons et typo via les tokens du `@theme` (`bg-primary`, `rounded-card`, `text-screen`…), jamais de valeur codée en dur.
- **Nommage des fichiers** : conventions Angular (`task-card.component.ts`, `task.store.ts`…).
- **Pas de logique métier dans les composants** : elle va dans le store ou dans des fonctions pures testables (ex. calcul des occurrences d'un jour).
- **Commits** : petits et fréquents, un jalon = plusieurs commits. Messages **en français**.

## PWA : diffusion, mises à jour, notifications

### Diffusion

- L'appli est servie en **HTTPS** (obligatoire pour les PWA). On partage **un lien** ; chacun l'**ajoute à son écran d'accueil**.
- Aucun passage par un store.

### Mises à jour

- Les mises à jour **fonctionnent sans back** : on redéploie les fichiers statiques ; le service worker détecte la nouvelle version.
- À prévoir : un message du type « **Nouvelle version disponible — Recharger** » (utiliser `SwUpdate` d'`@angular/service-worker`).
- Le service worker **ne s'active que dans un build de production**. Pour le tester : build de production servi localement (`ng build`, puis un serveur statique), ou après déploiement.

### Notifications et rappels

- Une PWA **ne peut pas programmer de notifications locales** quand elle est fermée. Pour notifier une appli fermée, il faut du **push web** envoyé **par un serveur**.
- **Conséquence en phase 1** : le bouton « Me le rappeler » est **stocké mais sans effet**. En phase 2, un back stockera les rappels et enverra un push à l'heure voulue.
- **iPhone** : le push web ne fonctionne que si l'appli est **installée sur l'écran d'accueil** et que l'utilisateur **accepte les notifications** (à confirmer au moment de l'implémenter).
- Si les rappels deviennent critiques et peu fiables en PWA, l'option de repli est **Capacitor** (déjà installé par défaut) pour emballer le même code en application native avec notifications locales.

### Données en phase 1

- Les données restent **sur l'appareil** de chaque personne (IndexedDB). **Pas de synchronisation** entre appareils. Prévenir les utilisateurs que vider les données du navigateur efface leurs tâches (un **export/import JSON** simple pourrait être un bon filet de sécurité — à discuter, Q8 dans [ROADMAP.md](../ROADMAP.md)).
