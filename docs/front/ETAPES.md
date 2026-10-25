# Étapes du front — état d'avancement

**À lire en début de conversation.** Mis à jour à chaque étape terminée.

> **État actuel** : M3 fait. **M4 : découpage à valider par Liam** avant de commencer l'étape 1.

Statuts : ✅ fait · 🔄 en cours · ⏭️ prochaine · ⬜ à faire.
Règles : une étape = un petit lot de fichiers vérifiable à l'écran (ou au build) ; les commits sont faits par Liam. Étape suivante seulement après validation de Liam. Jalons : [TODO.md](../TODO.md).

## Ce qui existe

- Thème de la maquette (`src/theme/variables.scss`), Tailwind 4 branché sur ces variables (`src/global.css`), police Figtree locale, locale `fr-FR`.
- Routes : `/` → `/tasks` → `/tasks/today` (`TodayPage`).
- Dates : `core/utils/date.utils.ts` (conversion et ajout de jours sur `YYYY-MM-DD`) ; affichage via le pipe `date` en `fr-FR`.
- En-tête du jour : `features/tasks/components/day-header` (boutons calendrier et profil sans action).
- Modèle `features/tasks/model/task.model.ts` (`Task`, `DayItem`, `Category`, `Priority`), catégories et tâches fictives (`mock-tasks.constants.ts`) dans `constants/`, `TaskStore` (`state/`) : jour sélectionné, éléments du jour et jours marqués chargés via `resource()` depuis le repository, `toggle` (écran mis à jour puis enregistrement).
- `data/task.repository.ts` : classe abstraite `TaskRepository` (`listForDay`, `datesWithItems`, `setDone`), qui sert de clé d'injection ; implémentation `LocalTaskRepository` (IndexedDB via Dexie), fournie dans `main.ts`.
- `data/task.database.ts` : base Dexie `todolist`, version 1 (`tasks`, index `date`) ; données fictives insérées à la création de la base.
- `utils/day-items.utils.ts` : `dayItems(tasks, day)` construit les `DayItem` d'un jour (filtre, tri par `order`).
- Liste du jour dans `today.page` ; carte `components/task-card` (couleurs de catégorie, pastille, horaire, icônes, priorité en 3 points, état « terminée » grisé et barré) ; `TaskStore.toggle` coche / décoche en mémoire. Pastille de catégorie à largeur minimale commune pour aligner les horaires.
- Carte de progression `components/progress-card` (texte, anneau SVG) ; `TaskStore.progress` calcule fait / total / pourcentage.
- Bandeau `components/week-strip` (semaine du jour sélectionné, points des jours avec tâches) ; `TaskStore.selectDay`, `daysWithItems` ; `weekDays` dans `date.utils.ts`. Données fictives : 2 tâches de plus, à J-2 et J+1.
- Dans `today.page` : rangée « Mes tâches » (recherche, filtre, Réorganiser : sans action), état vide (carte de progression masquée), bouton + flottant (sans action).

---

## M2 — Écran « Aujourd'hui » (données fictives) ✅

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | En-tête : date longue, titre (Hier / Aujourd'hui / Demain / « Vendredi 9 octobre »), boutons calendrier et profil | Date et titre corrects | ✅ |
| 2 | Modèle (`DayItem`, catégories, priorités), données fictives et store à signaux | Build OK | ✅ |
| 3 | Liste des tâches du jour (titres seuls) | Les 5 tâches de la maquette s'affichent | ✅ |
| 4 | Carte de tâche : couleurs de catégorie, pastille, horaire, icônes, points de priorité | Fidèle à la maquette | ✅ |
| 5 | Cocher / décocher | Carte grisée et barrée | ✅ |
| 6 | Carte de progression avec anneau | Texte et anneau suivent les cases cochées | ✅ |
| 7 | Bandeau de la semaine | Changer de jour, points corail / jaune | ✅ |
| 8 | Rangée « Mes tâches », état vide, bouton + | Jour sans tâche : carte masquée, « Rien de prévu ce jour-là » | ✅ |

---

## M3 — Modèle, repository et store ✅

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Type `Task` (tâche ponctuelle) ; `DayItem` construit à partir des tâches. Répétition laissée à M7 | Build OK, écran identique | ✅ |
| 2 | Interface `TaskRepository` + jeton d'injection, implémentation en mémoire (données fictives) ; store branché dessus | Écran identique à M2 | ✅ |
| 3 | `LocalTaskRepository` sur IndexedDB (schéma versionné), données de départ au premier lancement — après Q10 | Données visibles dans les outils du navigateur, écran identique | ✅ |
| 4 | Cocher persistant | Cocher, recharger la page : l'état est conservé | ✅ |

---

## M4 — Création et édition (tâches ponctuelles)

Hors périmètre : répétition (M7), « Réutiliser » et « Dupliquer » (M6), choix de la date au calendrier (M5 : en attendant, la date est affichée sans être modifiable).

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Feuille « Nouvelle tâche » vide : le + ouvre un `ion-modal` à breakpoints (poignée, titre, bouton fermer) | Ouvrir, fermer (croix, glisser, voile) | ⏭️ |
| 2 | Formulaire réactif typé : titre (obligatoire), description (compteur 0 / 200), date affichée, catégorie (Q5), priorité (Moyenne par défaut), rappel (Q6) | Champs fidèles à la maquette, bouton désactivé sans titre | ⬜ |
| 3 | Horaire facultatif : bouton en pointillés « Ajouter », heure de début puis de fin facultative (`ion-datetime`), fin après le début | Ajouter, modifier, retirer un horaire | ⬜ |
| 4 | Création : `createTask` dans le repository et le store, tâche ajoutée en fin de journée | La tâche apparaît, progression et bandeau à jour, conservée au rechargement | ⬜ |
| 5 | Page « Modifier la tâche » (route avec l'id) : toucher une carte l'ouvre, champs pré-remplis, « Enregistrer » (`updateTask`). Partage du formulaire avec la feuille : à proposer avant | Modifier, enregistrer, retour à la liste à jour | ⬜ |
| 6 | « Supprimer la tâche » avec confirmation (`ion-alert`), `deleteTask` | Annuler ne fait rien ; confirmer retire la tâche | ⬜ |
