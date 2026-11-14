# Avancement — Todolist

Découpage de chaque jalon en étapes : [front/ETAPES.md](front/ETAPES.md).

## Roadmap par jalons

Cocher au fur et à mesure. L'agent propose le jalon suivant à la fin de chaque jalon.

- [x] **M0 — Projet créé**
  `ionic start todolist blank --type=angular`, l'appli démarre.
- [x] **M1 — Thème et coquille**
  Variables du design system ([design/tokens](../design/tokens)) dans `variables.scss` ; police Figtree (idéalement **hébergée localement** pour fonctionner hors-ligne) ; fond d'écran, couleurs Ionic principales ; routes lazy-loadées vers `features/tasks`. *Apprentissage : système de thème d'Ionic, variables CSS.*
- [x] **M2 — Écran « Aujourd'hui » avec données en mémoire**
  Bandeau de semaine, carte de progression (anneau SVG), liste de cartes, cocher/décocher, FAB (sans action). Données **en dur** (les mêmes que la maquette). *Apprentissage : `ion-content`, `ion-list`, signals pour l'état.*
- [x] **M3 — Modèle, repository et store**
  Types ([ARCHITECTURE.md](ARCHITECTURE.md), modèle de données), interface `TaskRepository`, **implémentation IndexedDB** (confirmer Dexie avec Liam), `TaskStore` à signaux ; remplacer les données en dur. *Apprentissage : IndexedDB, injection d'une interface via un jeton.*
- [x] **M4 — Création et édition (tâches ponctuelles)**
  Feuille « Nouvelle tâche » (sans répétition) ; page « Modifier la tâche » ; suppression avec confirmation. *Apprentissage : `ion-modal` à breakpoints, formulaires réactifs dans Ionic, `ion-picker` pour l'horaire.*
- [x] **M5 — Calendrier**
  Feuille « Choisir un jour » ; jours surlignés ; liaison avec le bandeau et l'en-tête ; choix de date dans les formulaires. Grille maison (pas d'`ion-datetime`).
- [ ] **M6 — Réutiliser une tâche** + **dupliquer** depuis l'écran de modification. *(Mis de côté ; découpage proposé dans ETAPES.md.)*
- [ ] **M7 — Tâches hebdomadaires**
  Répétition à la création (7 pastilles) ; calcul des occurrences ; overrides (coché, modifié, supprimé) ; icône « boucle » ; bandeau d'information dans l'écran de modification. *Décisions à valider au passage : déplacer une occurrence, ordre par défaut.*
- [x] **M8 — Réorganisation**
  Poignée à gauche de chaque carte avec `ion-reorder-group` (sans mode) ; persistance de l'ordre du jour. *Apprentissage : API de réorganisation d'Ionic.*
- [ ] **M9 — Recherche et filtre** *(Mis de côté par Liam, code retiré ; boutons loupe et filtre retirés de l'écran. Découpage et choix de Q3 gardés dans ETAPES.md pour plus tard.)*
- [ ] **M10 — APK Android** (Q13) : plateforme Android Capacitor, intégration native (barre d'état, retour, clavier), icône, APK signé, mises à jour.
- [ ] **M10 bis — PWA** (reportée) : `@angular/pwa`, manifeste, service worker, message « nouvelle version disponible », hébergement HTTPS.
- [ ] **M11 — Phase 2 : back-end** ([ARCHITECTURE.md](ARCHITECTURE.md)).
- [x] **M18 — Navigation entre les jours** : balayage sur toute la page, flèches de semaine, jours d'un autre mois atténués, calendrier en un toucher, balayage des mois.
- [x] **M19 — Catégories personnalisées** : catégories en base, palette fixe de 8 couleurs, création depuis le formulaire, écran « Catégories » (avatar « L »), suppression avec réaffectation, réorganisation, catégorie par défaut.

---

## À faire ensuite (demandes de Liam)

- [ ] **Rappels** : rendre « Me le rappeler » effectif (notifications locales, possibles en APK via Capacitor).
- [ ] **Couleurs et thèmes** : revoir la palette (thèmes ?).

---

## Questions ouvertes

À poser à Liam **au moment où elles bloquent**, pas avant.

| # | Question | Impact |
|---|---|---|
| Q1 | **Contenu final de la barre d'onglets** — *M1 : pas de barre tant qu'il n'y a qu'un écran.* (l'onglet « Terminées » est supprimé ; « Profil » n'est pas conçu). Peut-être pas de barre d'onglets tant qu'il n'y a qu'un module ? | Navigation (M1/M2) |
| Q2 | Comment **arrêter une série** de tâches hebdomadaires, puisqu'on ne modifie que des occurrences ? (supprimer chaque occurrence, ou action « arrêter la répétition » ?) | M7 |
| Q3 | **Recherche et filtre** — M9 mis de côté. Choix faits avant la mise de côté : recherche par titre sur toutes les dates ; filtre par catégories + « Masquer les terminées », gardé au changement de jour, pas au rechargement ; pas de réorganisation avec un filtre actif | M9 |
| ~~Q4~~ | ~~État vide d'une journée~~ → carte de progression masquée + « Rien de prévu ce jour-là » / « Appuie sur + pour ajouter une tâche » | Tranché |
| ~~Q5~~ | ~~Catégorie par défaut~~ → **aucune présélection** : « Créer la tâche » reste désactivé tant qu'aucune catégorie n'est choisie ; depuis M19, une catégorie par défaut facultative est présélectionnée | Tranché |
| ~~Q6~~ | ~~Rappel inactif en phase 1~~ → **interrupteur actif** (valeur enregistrée) avec la mention « Notifications bientôt disponibles » | Tranché |
| ~~Q7~~ | ~~Langue des commentaires et des commits~~ → **français** pour les deux | Tranché |
| Q8 | **Export / import JSON** des données comme filet de sécurité ? | M10 |
| Q9 | Un **déplacement d'occurrence** vers un autre jour est-il autorisé ? | M7 |
| Q10 | ~~Dexie~~ → **accepté** (M3). **date-fns** : à décider quand le besoin se présente | M3 |
| Q11 | **Hébergement** de la PWA | M10 |
| ~~Q12~~ | ~~Jour affiché dans l'URL~~ → **paramètre `?date=YYYY-MM-DD`** sur `/tasks/day` ; chaque changement de jour **ajoute une entrée d'historique** (le retour remonte les jours) | Tranché |
| ~~Q13~~ | ~~APK au lieu de la PWA ?~~ → **APK Android d'abord** (Capacitor), PWA plus tard. Découpage dans ETAPES.md (M10) | Tranché |
| ~~Q14~~ | ~~Défilement de l'écran principal~~ → **bandeau de la semaine collant** en haut ; en-tête, progression et tâches défilent | Tranché |

## Décisions prises en cours de route

- **Titre de l'écran** : « Hier », « Aujourd'hui », « Demain », sinon « Vendredi 9 octobre » (M2).
- **Priorité sur la carte** : 3 points (pleins selon la priorité) à la place des 3 barres de la maquette, avec libellé accessible « Priorité haute »… (M2).
- **Carte de progression** : pas de cercle décoratif en fond (M2).
- **Pastilles de catégorie du formulaire** : neutres (blanc, contour) ; la sélectionnée prend la teinte de sa catégorie avec texte et contour d'accent, au lieu du fond plein de la maquette (M4).
- **Calendrier** : grille mensuelle maison plutôt qu'`ion-datetime` (point sous le numéro, cellules de 48 px). Ouvert depuis un formulaire : même feuille sans aperçu, boutons « Aujourd'hui » et « Choisir ce jour » (M5).
- **Réorganisation** : pas de mode « Réorganiser » ni de ↑ ↓ ; une poignée à gauche de chaque carte, à maintenir puis faire glisser (M8).
- **Date longue de l'en-tête** : affichée seulement quand le titre est « Hier », « Aujourd'hui » ou « Demain » (M2).
- **Changer de jour par balayage** sur l’écran du jour (gauche : jour suivant, droite : jour précédent), ajout hors maquette demandé par Liam.
- **Bandeau de la semaine** : chevrons qui changent la semaine affichée sans changer de jour ; jours d'un autre mois que le jour choisi atténués (M18) ; aujourd'hui entouré d'un contour violet, comme dans le calendrier.
- **Calendrier** : sans aperçu des tâches du jour ; grille de 6 rangées fixes ; balayage pour changer de mois (M18).
- **Catégories personnalisées** (M19) : palette fixe de 8 couleurs (numéro de couleur enregistré, pas de sélecteur libre) ; écran « Catégories » ouvert par l'avatar « L » ; supprimer une catégorie utilisée = choisir celle qui reprend ses tâches ; ordre par poignée (liste, pas de grille : `ion-reorder` est vertical seulement) ; catégorie par défaut facultative, présélectionnée dans « Nouvelle tâche » (sans elle, Q5 s'applique : aucune présélection) ; pas de maquette.
