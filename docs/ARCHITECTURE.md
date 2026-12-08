# Architecture — Todolist

## Décisions prises (journal de décisions)

Toutes ces décisions ont été prises par Liam ou validées par lui le 3 octobre 2026.

| # | Décision | Raison |
|---|---|---|
| D1 | Techno : **Ionic + Angular** | Choix de Liam : techno en vogue, il connaît Angular, il veut apprendre Ionic. |
| D2 | Appli **individuelle**, partagée avec quelques personnes | Pas de grand public : pas de store nécessaire. |
| D3 | Diffusion **APK Android** d'abord (Capacitor, sans store), PWA ensuite *(révisé, Q13)* | Choix de Liam. Au départ : PWA d'abord, pour des mises à jour instantanées. |
| D4 | **Pas de back-end en phase 1** | Données locales ; le back vient ensuite. La conséquence assumée : pas de rappels quand l'appli est fermée, pas de synchro. |
| D5 | **Monolithe modulaire** (un front, un back) à terme | Ni applis séparées à fusionner, ni microservices (disproportionné pour un développeur seul avec peu d'utilisateurs). |
| D6 | Back futur : **Spring Boot** (probable) | Stack maîtrisée par Liam. À confirmer au moment de la phase 2. |
| D7 | Design **vif et dynamique**, pas sobre | Demande de Liam après la première maquette (qui était plus sobre). |
| D8 | **Pas de mode sombre pour les tâches** ; le module Courses est en thème sombre *(révisé le 05/12/2026)* | Demande de Liam ; direction sombre retenue pour Courses. |
| D9 | Bandeau de la semaine **conservé** | Validé par Liam. |
| D10 | **Date et horaire facultatifs** | Une tâche peut ne pas avoir d'horaire (et la date est celle du jour par défaut). |
| D11 | **Réorganisation** possible dans la liste d'une journée | Demande de Liam. |
| D12 | **Réutiliser** une tâche + **tâches hebdomadaires** | Demande de Liam. |
| D13 | Modification d'une tâche répétée : **occurrence seulement** | Réponse de Liam. |
| D14 | Répétition : **hebdomadaire uniquement** | Réponse de Liam (« c'est très bien comme ça »). |
| D15 | La répétition se règle **à la création** (et non dans l'écran de modification) | Réponse de Liam. |
| D16 | **Pas d'onglet « Terminées »** | Réponse de Liam. |
| D17 | Écran des modules **retiré de la maquette** ; remplacé par un menu (D19) | Réponse de Liam. |
| D18 | **Back des recettes** (Courses), le 14/11/2026 : une API `maylee-api` et des workers reliés par **Kafka**, dans `back/` | Exception à D5, assumée pour apprendre Kafka : les traitements lents (IA) tournent dans des programmes séparés. L'API reste un monolithe modulaire (module `recipes`, puis `tasks`). Plan : [back/ETAPES.md](back/ETAPES.md). |
| D19 | **Changer de module** (Tâches / Courses) par un `ion-menu` ouvert par un bouton à gauche du titre, jamais en glissant ; panneau sombre partout | Le balayage sert déjà aux jours, aux onglets et au retour Android. Décidé le 05/12/2026. |
| D20 | Liste de courses dans **une table de la base Dexie des tâches** | Réponse de Liam (Q3 de Courses). |
| D21 | Recettes colorées par **type de plat** (`dishType`, 5 valeurs) renvoyé par le back | Pas de photo de recette ; couleur liée à une donnée écrite sur la carte. |

---

## Architecture

### Vue d'ensemble

```
┌──────────────────────────── Front (Ionic + Angular, PWA) ────────────────────────────┐
│                                                                                        │
│  Coquille (shell)         ->  thème, en-tête, navigation, futur sélecteur de modules  │
│                                                                                        │
│  features/tasks           ->  écrans, composants, store de la todolist                │
│       │                                                                                │
│       ▼                                                                                │
│  TaskRepository (interface)                                                            │
│       ├── LocalTaskRepository   (IndexedDB)   <- phase 1                              │
│       └── HttpTaskRepository    (API REST)    <- phase 2                              │
└────────────────────────────────────────────────────────────────────────────────────────┘
                                         │ (phase 2)
                                         ▼
                        Back Spring Boot (monolithe modulaire)
                           package tasks | (shopping) | (chat)
                                   une seule base, une seule auth
```

### Principes

1. **Un seul front, un seul back**, découpés en **modules** (monolithe modulaire). Pas de microservices, sauf les workers Kafka des recettes (D18).
2. Côté front, chaque module est un **dossier `features/<nom>`** avec ses routes **chargées à la demande** (lazy loading) et sa propre navigation. Modules : `tasks`, et `shopping` en cours ([shopping/SPEC.md](shopping/SPEC.md)).
3. **Le `TaskRepository` est la seule couture** entre l'UI et les données. Les composants et le store **ne connaissent jamais** IndexedDB ni HTTP. C'est ce qui permettra de brancher l'API Spring Boot sans réécrire les écrans.
4. **Un store à signaux** (`TaskStore`, service `providedIn: 'root'` ou fourni par la feature) expose l'état aux composants : tâches du jour sélectionné, jour sélectionné, mode réorganisation, progression, etc. Les composants lisent des `computed`, ils n'appellent pas le repository directement.
5. **Les modules ne communiquent que par des interfaces** (et jamais en important les internes d'un autre module). Cette règle vaut déjà pour le front et vaudra pour le back.

### Interface du repository (esquisse, à affiner au jalon M3)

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

### Évolution prévue (ne pas implémenter maintenant, mais ne pas l'empêcher)

- **Coquille de l'appli** : l'en-tête devra pouvoir accueillir un bouton « modules » (écran de sélection, à concevoir plus tard). Chaque module aura sa **propre barre d'onglets**. Garder la navigation de `tasks` **autonome** (ses propres routes enfants).
- **Back** : voir « Phase 2 : le back-end » plus bas.

---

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

---

## Règles métier

1. **Une tâche appartient à un jour.** La date est obligatoire (par défaut le jour affiché). L'horaire est **facultatif**.
2. **La répétition est uniquement hebdomadaire**, par jours de la semaine (au moins un). Elle se définit **à la création**.
3. **Toute modification d'une tâche répétée est locale à l'occurrence** (aucune modification de série). Cocher une occurrence ne coche que celle-ci.
4. **Suppression** : supprimer une occurrence = créer un override `deleted`. Supprimer une tâche ponctuelle = la retirer. *(Il n'y a pas encore de moyen d'arrêter une série entière : voir Q2 dans [TODO.md](TODO.md).)*
5. **Progression du jour** = (éléments cochés) / (éléments du jour). Le pourcentage est arrondi à l'entier.
6. **Réorganisation** : l'ordre est manuel, propre à chaque jour, et persistant.
7. **Pas de tri automatique** par heure, priorité ou catégorie.
8. **Réutiliser** copie les valeurs ; la copie est indépendante.
9. **Rappel** : booléen stocké ; l'effet réel (notification) n'existe qu'en phase 2.
10. **Dates** : toujours des **dates calendaires locales** (`YYYY-MM-DD`), jamais des instants UTC pour les tâches, afin d'éviter les décalages de fuseau/heure d'été.
11. **Texte** : titre obligatoire, description ≤ 200 caractères.

---

## Structure du dépôt visée

```
todo-list/
├─ CLAUDE.md                      ← règles de travail pour Claude Code
├─ docs/
│  ├─ README.md
│  ├─ ARCHITECTURE.md             ← ce document
│  └─ TODO.md                     ← jalons et questions ouvertes
├─ design/                        ← maquette (tokens, écrans, specs)
└─ front/                         ← application Ionic + Angular
   └─ src/
      ├─ theme/
      │  └─ variables.scss           ← couleurs, rayons, typo (design/tokens) en variables CSS
      ├─ global.css                ← Ionic + Tailwind (couches CSS, @theme)
      ├─ app/
      │  ├─ app.component.ts         ← coquille : <ion-app>, <ion-router-outlet>
      │  ├─ app.routes.ts            ← routes racine, lazy-loading par module
      │  ├─ core/                    ← services transverses
      │  │  ├─ constants/            ← constantes transverses
      │  │  └─ data/                 ← jetons d'injection, configuration du stockage
      │  ├─ shared/                  ← composants UI réutilisables (pastille, anneau, feuille…)
      │  └─ features/
      │     └─ tasks/
      │        ├─ tasks.routes.ts
      │        ├─ model/             ← types : Task, RecurringTemplate, DayItem…
      │        ├─ constants/         ← constantes (*.constants.ts) : catégories, priorités…
      │        ├─ data/              ← TaskRepository (interface) + LocalTaskRepository
      │        ├─ state/             ← TaskStore (signals)
      │        ├─ pages/             ← today, edit-occurrence
      │        ├─ sheets/            ← new-task, pick-day, reuse-task
      │        └─ components/        ← week-strip, progress-card, task-card, priority-bars…
      └─ assets/                     ← icônes de la PWA, polices
```

Les noms de dossiers sous `front/src/app` sont une **proposition** ; l'important est la séparation `model` / `data` / `state` / UI et le fait que **tout ce qui est propre à la todolist vit sous `features/tasks`**.

---

## Conventions de code

- **Angular** : composants **standalone**, `ChangeDetectionStrategy.OnPush`, **signals** (`signal`, `computed`, `effect` avec parcimonie), `inject()` plutôt que l'injection par constructeur, **nouvelle syntaxe de flux de contrôle** (`@if`, `@for`) si la version d'Angular la supporte.
- **Formulaires** : formulaires **réactifs typés** (`FormBuilder`/`FormGroup` typés), comme Liam en a l'habitude.
- **TypeScript** : `strict`, pas de `any`, types explicites sur les frontières (repository, store).
- **Langue** : identifiants de code (classes, variables, fichiers) **en anglais** ; **textes de l'interface en français** ; commentaires **en français**, courts.
- **Styles** : **classes Tailwind** dans les templates en priorité ; SCSS de composant possible mais avec parcimonie. Couleurs, rayons et typo via les tokens du `@theme` (`bg-primary`, `rounded-card`, `text-screen`…), jamais de valeur codée en dur.
- **Nommage des fichiers** : conventions Angular (`task-card.component.ts`, `task.store.ts`…).
- **Pas de logique métier dans les composants** : elle va dans le store ou dans des fonctions pures testables (ex. calcul des occurrences d'un jour).
- **Commits** : petits et fréquents, un jalon = plusieurs commits. Messages **en français**.

---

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

- Les données restent **sur l'appareil** de chaque personne (IndexedDB). **Pas de synchronisation** entre appareils. Prévenir les utilisateurs que vider les données du navigateur efface leurs tâches (un **export/import JSON** simple pourrait être un bon filet de sécurité — à discuter, Q8 dans [TODO.md](TODO.md)).

---

## Phase 2 : le back-end

> Hors périmètre actuel ; documenté pour que la phase 1 ne l'empêche pas.

- **Technologie probable** : **Spring Boot** (stack maîtrisée par Liam). Monolithe **modulaire** : un package par domaine (`tasks` d'abord ; `shopping`, `chat` plus tard), **une seule base**, **une seule authentification**.
- **Contrat** : API REST. L'implémentation `HttpTaskRepository` remplace `LocalTaskRepository` derrière la même interface `TaskRepository`.
- **Fonctions attendues** : authentification (les utilisateurs sont quelques personnes de confiance), **synchronisation** entre appareils, **rappels par push web**, sauvegarde des données.
- **À trancher le moment venu** : modèle d'authentification (un autre projet de Liam utilise « choisir son nom au lancement », sans mot de passe ; pour la todolist partagée entre quelques personnes, ce modèle est-il acceptable ?), stratégie de synchronisation (hors-ligne d'abord, résolution de conflits), hébergement.
- **Autres modules** : un **écran de sélection de modules** sera ajouté à la coquille du front (chaque module avec sa propre barre d'onglets). Le back du module « Courses » est décidé : D18.

---

## Glossaire

| Terme | Sens dans ce projet |
|---|---|
| **Occurrence** | Une instance, à une date donnée, d'une tâche répétée. |
| **Modèle (template)** | Le « patron » d'une tâche répétée (titre, jours de la semaine…). |
| **Override** | Exception stockée pour une occurrence précise (cochée, modifiée, supprimée, réordonnée). |
| **Élément du jour (`DayItem`)** | Vue unifiée affichée dans la liste : tâche ponctuelle ou occurrence. |
| **Feuille (sheet)** | Panneau qui monte du bas de l'écran (`ion-modal` à breakpoints). |
| **Coquille (shell)** | Le cadre de l'appli (thème, navigation, futur sélecteur de modules) qui contient les modules. |
| **Monolithe modulaire** | Une seule application découpée en modules internes aux frontières nettes. |
| **PWA** | Application web installable, avec service worker et fonctionnement hors-ligne. |
| **FAB** | Bouton d'action flottant (ici, le bouton d'ajout corail). |
