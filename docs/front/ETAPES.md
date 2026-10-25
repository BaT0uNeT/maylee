# Étapes du front — état d'avancement

**À lire en début de conversation.** Mis à jour à chaque étape terminée.

> **État actuel** : M2 en cours. Étapes 1–7 faites ; **étape 8 (rangée « Mes tâches », état vide, bouton +) faite, en attente de validation** ; ensuite : clôture de M2, puis M3.

Statuts : ✅ fait · 🔄 en cours · ⏭️ prochaine · ⬜ à faire.
Règles : une étape = un petit lot de fichiers vérifiable à l'écran (ou au build) ; les commits sont faits par Liam. Étape suivante seulement après validation de Liam. Jalons : [TODO.md](../TODO.md).

## Ce qui existe

- Thème de la maquette (`src/theme/variables.scss`), Tailwind 4 branché sur ces variables (`src/global.css`), police Figtree locale, locale `fr-FR`.
- Routes : `/` → `/tasks` → `/tasks/today` (`TodayPage`).
- Dates : `core/utils/date.utils.ts` (conversion et ajout de jours sur `YYYY-MM-DD`) ; affichage via le pipe `date` en `fr-FR`.
- En-tête du jour : `features/tasks/components/day-header` (boutons calendrier et profil sans action).
- Modèle `features/tasks/model/task.model.ts` (`DayItem`, `Category`, `Priority`), catégories et 5 tâches fictives dans `constants/`, `TaskStore` (`state/`) : jour sélectionné, éléments du jour, `toggle`.
- Liste du jour dans `today.page` ; carte `components/task-card` (couleurs de catégorie, pastille, horaire, icônes, priorité en 3 points, état « terminée » grisé et barré) ; `TaskStore.toggle` coche / décoche en mémoire. Pastille de catégorie à largeur minimale commune pour aligner les horaires.
- Carte de progression `components/progress-card` (texte, anneau SVG) ; `TaskStore.progress` calcule fait / total / pourcentage.
- Bandeau `components/week-strip` (semaine du jour sélectionné, points des jours avec tâches) ; `TaskStore.selectDay`, `daysWithItems` ; `weekDays` dans `date.utils.ts`. Données fictives : 2 tâches de plus, à J-2 et J+1.
- Dans `today.page` : rangée « Mes tâches » (recherche, filtre, Réorganiser : sans action), état vide (carte de progression masquée), bouton + flottant (sans action).

---

## M2 — Écran « Aujourd'hui » (données fictives)

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | En-tête : date longue, titre (Hier / Aujourd'hui / Demain / « Vendredi 9 octobre »), boutons calendrier et profil | Date et titre corrects | ✅ |
| 2 | Modèle (`DayItem`, catégories, priorités), données fictives et store à signaux | Build OK | ✅ |
| 3 | Liste des tâches du jour (titres seuls) | Les 5 tâches de la maquette s'affichent | ✅ |
| 4 | Carte de tâche : couleurs de catégorie, pastille, horaire, icônes, points de priorité | Fidèle à la maquette | ✅ |
| 5 | Cocher / décocher | Carte grisée et barrée | ✅ |
| 6 | Carte de progression avec anneau | Texte et anneau suivent les cases cochées | ✅ |
| 7 | Bandeau de la semaine | Changer de jour, points corail / jaune | ✅ |
| 8 | Rangée « Mes tâches », état vide, bouton + | Jour sans tâche : carte masquée, « Rien de prévu ce jour-là » | 🔄 |

---

## M3 — Modèle, repository et store

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Types complets : `Task`, `RecurringTemplate`, `OccurrenceOverride`, `ItemRef` | Build OK | ⬜ |
| 2 | Interface `TaskRepository` + jeton d'injection | Build OK | ⬜ |
| 3 | `LocalTaskRepository` sur IndexedDB (schéma versionné) — après Q10 | Données visibles dans les outils du navigateur | ⬜ |
| 4 | Données de départ au premier lancement (remplace les données fictives) | Écran identique à M2 | ⬜ |
| 5 | Store branché sur le repository (chargement du jour, cocher persistant) | Cocher, recharger la page : l'état est conservé | ⬜ |
| 6 | Fonctions pures du jour (`listForDay`, progression) sorties du store | Build OK, comportement inchangé | ⬜ |

Les jalons suivants seront découpés ici au moment de les attaquer.
