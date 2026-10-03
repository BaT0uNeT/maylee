# Avancement — Todolist

## Roadmap par jalons

Cocher au fur et à mesure. L'agent propose le jalon suivant à la fin de chaque jalon.

- [x] **M0 — Projet créé**
  `ionic start todolist blank --type=angular`, `ng add @angular/pwa`, l'appli démarre.
- [ ] **M1 — Thème et coquille**
  Variables du design system ([design/tokens](design/tokens)) dans `variables.scss` ; police Figtree (idéalement **hébergée localement** pour fonctionner hors-ligne) ; fond d'écran, couleurs Ionic principales ; routes lazy-loadées vers `features/tasks`. *Apprentissage : système de thème d'Ionic, variables CSS.*
- [ ] **M2 — Écran « Aujourd'hui » avec données en mémoire**
  Bandeau de semaine, carte de progression (anneau SVG), liste de cartes, cocher/décocher, FAB (sans action). Données **en dur** (les mêmes que la maquette). *Apprentissage : `ion-content`, `ion-list`, signals pour l'état.*
- [ ] **M3 — Modèle, repository et store**
  Types ([ARCHITECTURE.md](ARCHITECTURE.md), modèle de données), interface `TaskRepository`, **implémentation IndexedDB** (confirmer Dexie avec Liam), `TaskStore` à signaux ; remplacer les données en dur. *Apprentissage : IndexedDB, injection d'une interface via un jeton.*
- [ ] **M4 — Création et édition (tâches ponctuelles)**
  Feuille « Nouvelle tâche » (sans répétition) ; page « Modifier la tâche » ; suppression avec confirmation. *Apprentissage : `ion-modal` à breakpoints, formulaires réactifs dans Ionic, `ion-datetime` pour l'horaire.*
- [ ] **M5 — Calendrier**
  Feuille « Choisir un jour » ; jours surlignés ; liaison avec le bandeau et l'en-tête ; choix de date dans les formulaires. *Apprentissage : `ion-datetime` et `highlightedDates`.*
- [ ] **M6 — Réutiliser une tâche** + **dupliquer** depuis l'écran de modification.
- [ ] **M7 — Tâches hebdomadaires**
  Répétition à la création (7 pastilles) ; calcul des occurrences ; overrides (coché, modifié, supprimé) ; icône « boucle » ; bandeau d'information dans l'écran de modification. *Décisions à valider au passage : déplacer une occurrence, ordre par défaut.*
- [ ] **M8 — Réorganisation**
  Mode « Réorganiser » avec `ion-reorder-group` ; persistance de l'ordre du jour ; alternative accessible (↑ ↓). *Apprentissage : API de réorganisation d'Ionic.*
- [ ] **M9 — Recherche et filtre** (après avoir tranché Q3).
- [ ] **M10 — PWA : finitions et déploiement**
  Manifeste (nom, icônes, couleur de thème `#5B3FE8`), service worker, **message « nouvelle version disponible »** avec rechargement, test d'installation sur Android et iPhone, hébergement HTTPS (hébergement statique ; Liam utilise déjà Railway + nginx pour un autre projet). *Apprentissage : cycle de vie d'un service worker.*
- [ ] **M11 — Phase 2 : back-end** ([ARCHITECTURE.md](ARCHITECTURE.md)).

---

## Questions ouvertes

À poser à Liam **au moment où elles bloquent**, pas avant.

| # | Question | Impact |
|---|---|---|
| Q1 | **Contenu final de la barre d'onglets** (l'onglet « Terminées » est supprimé ; « Profil » n'est pas conçu). Peut-être pas de barre d'onglets tant qu'il n'y a qu'un module ? | Navigation (M1/M2) |
| Q2 | Comment **arrêter une série** de tâches hebdomadaires, puisqu'on ne modifie que des occurrences ? (supprimer chaque occurrence, ou action « arrêter la répétition » ?) | M7 |
| Q3 | Comportement de la **recherche** (par titre, sur le jour ou sur tout ?) et du **filtre** (catégorie ? priorité ?) | M9 |
| Q4 | **État vide** d'une journée sans tâche (texte, illustration, carte de progression masquée ?) | M2 |
| Q5 | **Catégorie par défaut** à la création (aucune présélection, ou « Perso » ?) | M4 |
| Q6 | Rappel inactif en phase 1 : **masquer, griser ou laisser** le bouton ? | M4 |
| ~~Q7~~ | ~~Langue des commentaires et des commits~~ → **français** pour les deux | Tranché |
| Q8 | **Export / import JSON** des données comme filet de sécurité ? | M10 |
| Q9 | Un **déplacement d'occurrence** vers un autre jour est-il autorisé ? | M7 |
| Q10 | **Dexie** et **date-fns** : acceptés comme dépendances ? | M3 |
| Q11 | **Hébergement** de la PWA | M10 |
