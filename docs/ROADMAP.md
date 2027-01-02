# Roadmap

Une ligne par jalon, pour les trois parties. Le détail et l'état de chaque étape sont dans les `ETAPES.md` ; les décisions dans [DECISIONS.md](DECISIONS.md).

Cocher au fur et à mesure. L'agent propose le jalon suivant à la fin de chaque jalon.

## Front des tâches

Détail : [front/ETAPES.md](front/ETAPES.md).

- [x] **M0 — Projet créé**
  `ionic start todolist blank --type=angular`, l'appli démarre.
- [x] **M1 — Thème et coquille**
  Variables du design system ([design/tokens](../design/tokens)) dans `variables.scss` ; police Figtree (idéalement **hébergée localement** pour fonctionner hors-ligne) ; fond d'écran, couleurs Ionic principales ; routes lazy-loadées vers `features/tasks`. *Apprentissage : système de thème d'Ionic, variables CSS.*
- [x] **M2 — Écran « Aujourd'hui » avec données en mémoire**
  Bandeau de semaine, carte de progression (anneau SVG), liste de cartes, cocher/décocher, FAB (sans action). Données **en dur** (les mêmes que la maquette). *Apprentissage : `ion-content`, `ion-list`, signals pour l'état.*
- [x] **M3 — Modèle, repository et store**
  Types ([front/SPEC.md](front/SPEC.md), modèle de données), interface `TaskRepository`, **implémentation IndexedDB** (Dexie), `TaskStore` à signaux ; remplacer les données en dur. *Apprentissage : IndexedDB, injection d'une interface via un jeton.*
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
- [x] **M10 — APK Android** (Q13) : plateforme Android Capacitor, icône, APK signé, mises à jour.
- [ ] **M10 bis — Appli web pour iPhone** (D39) : installable depuis Safari, mises à jour proposées dans l'appli, rappels envoyés par l'API.
- [x] **M11 — Comptes et tâches dans l'API** (D28 à D34) : connexion obligatoire, tâches et catégories dans l'API, API et Postgres en ligne sur Railway.
- [x] **M18 — Navigation entre les jours** : balayage sur toute la page, flèches de semaine, jours d'un autre mois atténués, calendrier en un toucher, balayage des mois.
- [x] **M19 — Catégories personnalisées** : catégories en base, palette fixe de 8 couleurs, création depuis le formulaire, écran « Catégories » (avatar « L »), suppression avec réaffectation, réorganisation, catégorie par défaut.

- [ ] **M20 — Rappels** : notifications locales de l'APK, page « Réglages » (rappels et catégories), ouverture du bon jour.
- [ ] **M21 — IPA iPhone** *(Mis de côté : remplacé par M10 bis, D39.)*

À faire ensuite (demandes de Liam) :

- [x] **Couleurs et thèmes** : palette revue, thème sombre « Encre » (D8).

## Courses

Détail : [shopping/ETAPES.md](shopping/ETAPES.md).

- [ ] **C1 — Navigation et thème** : maquette reportée ; page Courses, menu Tâches / Courses, onglets Liste / Recettes.
- [x] **C2 — Liste de courses** : saisie, panier, saisie libre et fusion des quantités (dans l'API, D36), plusieurs listes, catégories, modification d'un article.
- [ ] **C2 bis — Liste de la semaine et articles par défaut** : page « Réglages » de Courses, liste créée chaque semaine quand les recettes arrivent (S21, S22).
- [ ] **C2 ter — Mode admin** : relancer les recettes de la semaine depuis l'appli (D41, K12).
- [x] **C2 quater — Références Lidl** : référence affichée sous le nom des articles, produits Lidl dans les suggestions (S23).
- [ ] **C3 — Recettes (données d'exemple)** : cartes, états de l'onglet, détail d'une recette, portions, « Ajouter à la liste ».
- [ ] **C4 — Recettes choisies et recherche** : onglet « À cuisiner » (S18), page « Toutes les recettes » (S19). Après le branchement des recettes sur l'API.

## Back des recettes (Kafka)

Détail : [back/ETAPES.md](back/ETAPES.md) ; construction : [back/SPEC.md](back/SPEC.md).

| Étape | Notion Kafka | Statut |
|---|---|---|
| 0 — Kafka sans code | topics, partitions, offsets, groupes | ✅ |
| 1 — Premier producer | sérialisation, clé, accusé de réception | ✅ |
| 2 — Premier consumer | groupe, offset, reprise | ✅ |
| 3 — Lire, transformer, écrire | au moins une fois, doublons | ✅ |
| 4 — Une demande par utilisateur | partitionnement, parallélisme, rebalance | ✅ |
| 5 — Premier bout en bout | consumer idempotent | ✅ |
| 6 — Quand ça casse | retry, backoff, DLT, message empoisonné | ✅ |
| 7 — Rejouer | reset d'offsets, rétention | ✅ |
| 8 — Vraie IA, vrai prospectus | traitements lents, quotas, claim check | ✅ |
| 8 bis — Recettes communes à tous (K10) | évolution du contrat, nouveau topic d'entrée et offsets | ✅ |
| 9 — Profils utilisateurs | topic compacté, outbox | mise de côté (K10) |
| 10 — Historique des prix | Kafka Streams, KTable | ✅ |
| 11 — Déployer sur Railway | adresses annoncées, exploitation | ⬜ |

Ce que chaque étape du back débloque côté Courses :

| Étape back | Débloque côté front |
|---|---|
| aucune | C1 navigation, C2 liste de courses, C3 recettes d'exemple |
| 5 | Branchement de l'API (semaine courante, liste des semaines) |
| Profils dans l'API (K10) | Écran Profil |
| 11 | Recettes et liste de la semaine (S22) sur le téléphone, API en HTTPS |

À prévoir pour « Ajouter à la liste » avec les vraies recettes (C3 étape 4) :

- **Catégorie donnée par l'IA** : champ `category` dans `Ingredient`, choisi parmi les dix de S15 (`ProductCategory` déplacé dans `maylee-common`), « autre » si la réponse est hors liste ; utilisée seulement pour créer un produit inconnu, un produit connu garde la sienne.
- **Noms courants** : en demander à l'IA, sans « émincé » ni « bien mûr », sinon doublon en « Autre » et quantités non additionnées.
- **Ingrédients sans quantité** : un article sans quantité compte pour un (S11), donc « sel » dans deux recettes donnerait « Sel 2 » ; à trancher.
- **Étapes sans quantités** : le demander à l'IA, car le texte des étapes ne suit pas les portions (S20).

---

## Questions ouvertes

À poser à Liam **au moment où elles bloquent**, pas avant. Une fois tranchée, une question passe dans [DECISIONS.md](DECISIONS.md).

| # | Question | Impact |
|---|---|---|
| Q1 | **Contenu final de la barre d'onglets** — *M1 : pas de barre tant qu'il n'y a qu'un écran.* (l'onglet « Terminées » est supprimé ; « Profil » n'est pas conçu). Peut-être pas de barre d'onglets tant qu'il n'y a qu'un module ? | Navigation (M1/M2) |
| Q2 | Comment **arrêter une série** de tâches hebdomadaires, puisqu'on ne modifie que des occurrences ? (supprimer chaque occurrence, ou action « arrêter la répétition » ?) | M7 |
| Q3 | **Recherche et filtre** — M9 mis de côté. Choix faits avant la mise de côté : recherche par titre sur toutes les dates ; filtre par catégories + « Masquer les terminées », gardé au changement de jour, pas au rechargement ; pas de réorganisation avec un filtre actif | M9 |
| Q9 | Un **déplacement d'occurrence** vers un autre jour est-il autorisé ? | M7 |
| Q10 | **date-fns** : à décider quand le besoin se présente (Dexie : retiré, D28) | — |
| Q15 | **Sauvegardes de la base en ligne** : quotidiennes dans Railway si l'offre Hobby le permet, sinon copie avec `pg_dump` sur le PC | Tâches des comptes |
| K8 | Tables enrichies à partir de `recipe_suggestion` : options dans [DECISIONS.md](DECISIONS.md) | Back, au premier besoin |

