# Étapes du front — état d'avancement

**À lire en début de conversation.** Mis à jour à chaque étape terminée.

> **État actuel** : **M18 (navigation entre les jours) terminé**, à vérifier par Liam. Prochain proposé : M19 (catégories personnalisées), questions à trancher avant l'étape 1. M8 terminé, M6 et M9 mis de côté. M10 (APK Android) : premier build fait, suite du découpage à reprendre. Sous-appli Courses : voir [shopping/TODO.md](../shopping/TODO.md).

Statuts : ✅ fait · 🔄 en cours · ⏭️ prochaine · ⬜ à faire.
Règles : une étape = un petit lot de fichiers vérifiable à l'écran (ou au build) ; les commits sont faits par Liam. Étape suivante seulement après validation de Liam. Jalons : [TODO.md](../TODO.md).

## Ce qui existe

- **Thème** : `theme/variables.scss` (tokens `--td-*`), Tailwind 4 branché dessus (`global.css`), Figtree locale, locale `fr-FR`. Utilitaires maison dans `global.css` : zones sûres (`pt-safe-*`, `pb-safe-*`, `top-safe-*`, `bottom-safe-*`) et boutons (`btn-primary`, `btn-secondary`, `btn-icon`, `btn-choice` sélectionné par `aria-pressed`).
- **Routes** : `/` → `/tasks/day?date=YYYY-MM-DD` (`DayPage`) ; `/tasks/edit/:id` (`EditTaskPage`). Paramètres reçus en `input()` (`withComponentInputBinding`).
- **Core** : `utils/date.utils.ts` (dates `YYYY-MM-DD` : `todayIso`, `isIsoDate`, `addDays`, `weekDays`, `monthDays`…, heures `HH:mm`, `timeRangeLabel`) ; `services/sheet.service.ts` (`SheetService.open(component, props)` → `{ data, role }`) ; `constants/sheet.constants.ts` (`SHEET_OPTIONS`, `SHEET_ROLES`) ; `components/sheet-header` (titre + croix qui ferme la feuille).
- **Données** : `model/task.model.ts` ; `TaskRepository` (classe abstraite = clé d'injection) et `LocalTaskRepository` (Dexie, base `todolist` v1, données fictives au premier lancement), fourni dans `main.ts`. `TaskStore` : jour sélectionné, éléments du jour et jours marqués par `resource()`, `dayLoading`, `progress`, mises à jour optimistes (`toggle`, `moveItem`).
- **Écran du jour** (`pages/day`) : en-tête (`day-header`), bandeau de la semaine collant (`week-strip`), progression (`progress-card`), « Mes tâches » (titre seul), cartes (`task-card`, poignée de réorganisation), état vide masqué pendant le chargement, bouton + (feuille « Nouvelle tâche »). Le jour vient de l'URL : bandeau, balayage et calendrier font `goToDay` (une entrée d'historique par jour ; sans date valide, `replaceUrl` avec le jour du store). Balayage : directive partagée `core/directives/swipe` (contenu qui suit le doigt, seuil 60 px, sortie puis entrée animées, priorité 50 pour passer devant le glissement des feuilles). Bandeau : chevrons qui changent la semaine affichée (`TaskStore.shownWeek`) sans changer de jour, jours d'un autre mois atténués.
- **Formulaire** partagé `components/task-form` + `utils/task-form.utils.ts` (`createTaskForm`, `toTaskInput`) : feuille `sheets/new-task` et page `pages/edit-task` (enregistrer, supprimer après `ion-alert`). Changer la date place la tâche en fin du nouveau jour.
- **Feuilles** (`sheets/`, `ion-modal` classe `sheet`, `expandToScroll: false`) : `day-picker` (grille maison de 6 rangées fixes, points des jours, balayage pour changer de mois, sans aperçu ; `fromForm` : « Choisir ce jour » au lieu de « Voir ce jour »), `time` (`ion-picker` heures/minutes + durées, fin plafonnée à 23:59). Libellés et points des jours partagés : `utils/day-cell.utils.ts`.
- **Pièges** : `provideIonicAngular({ useSetInputAPI: true })` pour passer les `componentProps` aux `input()` ; ne pas nommer un champ `modal` dans un composant ouvert en modale ; zone qui défile dans une feuille = classe `ion-content-scroll-host` ; `overflow-x-clip` (pas `hidden`) sur l'écran du jour pour garder le bandeau collant.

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

- Réorganisation sans mode : poignée `ion-reorder` (`reorder-two-outline`, libellé « Déplacer « … » ») à gauche de chaque carte ; liste dans un `ion-reorder-group` toujours actif (rôles `list` / `listitem`, écart entre cartes en `pb-2` pour que le décalage pendant le glissement le compte). `ionReorderEnd` → `complete()` puis `TaskStore.moveItem(from, to)` : écran mis à jour, puis `reorderDay(ids)` du repository réécrit `order` de toutes les tâches du jour (`bulkUpdate` Dexie). Bouton « Réorganiser » retiré.
---

## M4 — Création et édition (tâches ponctuelles) ✅

Hors périmètre : répétition (M7), « Réutiliser » et « Dupliquer » (M6), choix de la date au calendrier (M5 : en attendant, la date est affichée sans être modifiable).

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Feuille « Nouvelle tâche » vide : le + ouvre un `ion-modal` à breakpoints (poignée, titre, bouton fermer) | Ouvrir, fermer (croix, glisser, voile) | ✅ |
| 2 | Formulaire réactif typé : titre (obligatoire), description (compteur 0 / 200), date affichée, catégorie (Q5), priorité (Moyenne par défaut), rappel (Q6) | Champs fidèles à la maquette, bouton désactivé sans titre | ✅ |
| 3 | Horaire facultatif : bouton en pointillés « Ajouter », feuille dédiée (heure de début + durée facultative), fin après le début | Ajouter, modifier, retirer un horaire | ✅ |
| 4 | Création : `createTask` dans le repository et le store, tâche ajoutée en fin de journée | La tâche apparaît, progression et bandeau à jour, conservée au rechargement | ✅ |
| 5 | Page « Modifier la tâche » (route avec l'id) : toucher une carte l'ouvre, champs pré-remplis, « Enregistrer » (`updateTask`). Partage du formulaire avec la feuille : à proposer avant | Modifier, enregistrer, retour à la liste à jour | ✅ |
| 6 | « Supprimer la tâche » avec confirmation (`ion-alert`), `deleteTask` | Annuler ne fait rien ; confirmer retire la tâche | ✅ |

---

## M5 — Calendrier ✅

Feuille « Choisir un jour » (maquette `Calendrier.dc.html`, SPECS 9.2), dans `sheets/day-picker`. Grille maison (`monthDays` dans `date.utils.ts`), pas d'`ion-datetime`. Depuis un formulaire : même feuille sans aperçu, boutons « Aujourd'hui » et « Choisir ce jour ».

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Feuille vide : le bouton calendrier de l'en-tête l'ouvre (poignée, titre « Choisir un jour », fermer) | Ouvrir, fermer | ✅ |
| 2 | Grille du mois : mois précédent / suivant, « Octobre 2026 », L M M J V S D, jours des mois voisins grisés, aujourd'hui (contour), jour choisi (violet). Toucher un jour le choisit dans la feuille seulement | Naviguer, choisir un jour | ✅ |
| 3 | Points corail des jours avec tâches (`datesWithItems` sur la grille affichée), point jaune sur le jour choisi, légende | Points corrects en changeant de mois | ✅ |
| 4 | Aperçu du jour choisi : titre (« Vendredi 9 octobre »), lignes teintées (titre + horaire) | L'aperçu suit le jour touché | ✅ |
| 5 | « Aujourd'hui » et « Voir ce jour » : changent le jour sélectionné du store, la feuille se ferme ; en-tête, bandeau et liste suivent | Aller à un jour d'un autre mois et revenir à aujourd'hui | ✅ |
| 6 | Date dans les formulaires : la case Date (« Nouvelle tâche » et « Modifier ») ouvre le calendrier ; changer la date d'une tâche existante la place en fin de journée du nouveau jour | Créer une tâche pour un autre jour, déplacer une tâche | ✅ |

---

## M6 — Réutiliser et dupliquer (mis de côté, découpage non validé)

Feuille « Réutiliser une tâche » (maquette `Reutiliser.dc.html`, SPECS 9.4) dans `sheets/reuse-task`, ouverte depuis « Nouvelle tâche » ; bouton « Dupliquer » de la page « Modifier » (SPECS 9.5). La copie est indépendante de l'originale. Hors périmètre : mention « Chaque semaine » des tâches répétées (M7).

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Bouton « Réutiliser » (pastille `primary-tint`, icône `time-outline`) dans l'en-tête de « Nouvelle tâche » ; il ouvre une feuille vide « Réutiliser une tâche » (titre, fermer). `sheet-header` accepte un bouton en plus (projection de contenu) | Ouvrir, fermer, la feuille « Nouvelle tâche » reste intacte | ⬜ |
| 2 | `listReusable(query?)` dans le repository et le store ; section « Récentes » : cartes teintées (titre, pastille de catégorie, horaire), sélection unique (cercle coché violet, contour violet) | Liste fidèle à la maquette, une seule tâche sélectionnée | ⬜ |
| 3 | Champ « Rechercher une tâche passée » : filtre la liste par titre | Taper un mot réduit la liste ; aucun résultat : message | ⬜ |
| 4 | « Pour quel jour ? » (Aujourd'hui / Demain / Autre → calendrier « Choisir ce jour ») et « Continuer » (désactivé sans sélection) : la feuille se ferme et le formulaire « Nouvelle tâche » est pré-rempli (titre, description, catégorie, priorité, horaire, rappel) avec la date cible | Réutiliser une tâche, la créer, l'originale est inchangée | ⬜ |
| 5 | Bouton rond « Dupliquer la tâche » (`copy-outline`, `primary-tint`) à droite du titre de « Modifier » | Voir question 2 | ⬜ |

Questions à trancher :
1. **Quelles tâches dans « Récentes » ?** Proposition : toutes les tâches (passées et à venir), **une seule par titre** (la plus récente), triées de la plus récente à la plus ancienne, 20 au plus ; la recherche porte sur toutes. Variante : seulement les jours passés, comme le dit le placeholder.
2. **Que fait « Dupliquer » ?** Proposition : le calendrier « Choisir ce jour » s'ouvre, puis la feuille « Nouvelle tâche » pré-remplie avec ce jour (on peut encore tout modifier avant « Créer la tâche »). Variante plus rapide : la copie est créée directement en fin de journée du jour choisi, avec un toast « Tâche dupliquée au jeudi 29 octobre ».

---

## M8 — Réorganisation ✅

Pas de mode : une poignée à gauche de chaque carte, qu'on maintient puis fait glisser (demande de Liam, remplace le mode « Réorganiser » / ↑ ↓ de la maquette). Ionic 9 : `ion-reorder-group` + `ion-reorder`, événement `ionReorderEnd` puis `complete()`.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Poignée à gauche de chaque carte, glisser-déposer toujours actif ; ordre mis à jour à l'écran (`TaskStore.moveItem`) ; bouton « Réorganiser » retiré | Glisser une carte vers le bas / le haut, les autres se décalent | ✅ |
| 2 | Enregistrement : `reorderDay(ids)` dans le repository (réécrit `order` des tâches du jour) | Déplacer, recharger : l'ordre est conservé | ✅ |

Question à trancher plus tard : `ion-reorder` ne se manipule ni au clavier ni au lecteur d'écran. Alternative accessible (actions « Monter » / « Descendre » sur la poignée) ou non ?

---

## M9 — Recherche et filtre (mis de côté)

Mis de côté par Liam : étapes 1 et 2 avaient été faites puis **retirées du code** (feuilles `search` et `filter`, `searchTasks`, filtre du store, boutons loupe et filtre). Découpage gardé pour plus tard.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Loupe → feuille « Rechercher » : champ (focus à l'ouverture), résultats par titre sur **toutes les dates** (`searchTasks(query)` dans le repository), lignes teintées titre + date + horaire, triées par date ; toucher un résultat affiche ce jour et ferme la feuille ; « Aucun résultat » | Chercher un mot, aller au jour trouvé | ⬜ |
| 2 | Filtre → feuille « Filtrer » : catégories (pastilles, plusieurs possibles) et « Masquer les terminées » ; « Appliquer » / « Réinitialiser ». Filtre gardé dans le store, appliqué à la liste du jour (la progression reste calculée sur toute la journée) | Filtrer, changer de jour : le filtre s'applique toujours | ⬜ |
| 3 | Filtre actif visible : bouton filtre en `primary-tint` avec un point ; liste vide à cause du filtre : « Aucune tâche ne correspond au filtre » + lien « Réinitialiser » | Le bouton signale le filtre, l'état vide est distinct de « Rien de prévu » | ⬜ |

Décisions (Q3) : recherche par titre sur toutes les dates ; filtre par catégories + « Masquer les terminées » (pas de priorité), gardé au changement de jour mais pas au rechargement ; réorganisation impossible tant qu'un filtre est actif.

---

## M10 — APK Android (proposé, à valider)

Q13 tranchée : **APK Android d'abord** avec Capacitor (déjà présent : `@capacitor/core` 8, `capacitor.config.ts`, appId `fr.todolist.app`), la PWA plus tard. Sur le poste : SDK Android présent ; Java installé = 25, alors que Gradle / Android attend le JDK 21 fourni avec Android Studio (à régler à l'étape 1). Les commandes qui lancent l'appli (Android Studio, émulateur, téléphone en USB) sont faites par Liam.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Plateforme Android : `@capacitor/android` (nouvelle dépendance), `npx cap add android` → dossier `front/android/` (versionné), script `build` + `npx cap sync`. README mis à jour | L'appli s'ouvre sur l'émulateur ou le téléphone, les tâches s'enregistrent et restent après fermeture | ⬜ |
| 2 | Intégration native : barre d'état (couleur, icônes sombres, `@capacitor/status-bar`), zones sûres en plein écran (Android 15+), bouton retour (remonte l'historique, quitte l'appli à la racine, ferme d'abord une feuille ouverte), clavier qui ne masque pas les champs | Barre d'état lisible, rien sous l'encoche, retour cohérent, champ visible clavier ouvert | ⬜ |
| 3 | Icône et écran de démarrage : une image source, déclinées pour Android (`@capacitor/assets`, outil de dev) | Icône sur l'écran d'accueil et écran de démarrage corrects | ⬜ |
| 4 | APK signé : clé de signature (créée par Liam, gardée **hors du dépôt**), `versionCode` / `versionName`, build `release` → fichier `.apk` à installer | L'APK s'installe sur un téléphone (sources inconnues autorisées) | ⬜ |
| 5 | Mises à jour : selon la question 2 | Installer une version plus récente : les tâches sont conservées | ⬜ |

Points importants :
- **Garder la même clé de signature** pour toutes les versions : une mise à jour signée autrement oblige à désinstaller, ce qui **efface les tâches**.
- Les tâches vivent dans l'appli (IndexedDB de la WebView) : désinstaller l'appli les efface. L'export / import JSON (Q8) devient plus utile qu'avec la PWA.
- Un APK ne sert qu'à Android. Pour un iPhone : PWA (plus tard) ou appli iOS (Mac + compte développeur Apple payant).

Questions à trancher :
1. **Identifiant de l'appli** : garder `fr.todolist.app` ? Il ne peut plus changer après la première installation. Avis : prendre un identifiant à toi, par ex. `fr.liam.todolist`.
2. **Mises à jour** : (a) manuelles (je t'envoie l'APK, tu l'installes par-dessus) ; (b) au démarrage, l'appli lit un `version.json` hébergé et propose de télécharger le nouvel APK ; (c) mises à jour à distance de la partie web (Capgo) ; (d) Play Store en test interne (compte développeur 25 $). Avis : (a) pour commencer, (b) si l'appli est partagée à d'autres personnes.
3. **Icône** : coche blanche sur carré violet `#5B3FE8`, ou image fournie par toi ?
4. **Export / import JSON (Q8)** : l'ajouter maintenant en étape 6 ? Avis : oui, avant de partager l'appli.

PWA (ancien découpage de M10) : reportée, à reprendre après l'APK.

---

## M18 — Navigation entre les jours ✅

Demandes de Liam : balayage sur toute la page, flèches de semaine, jours d'un autre mois atténués, calendrier plus direct.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Balayage sur toute la page : la zone sous le bandeau occupe toute la hauteur de l'écran (`min-h-full` + `flex-1`, marge du bas `pb-28` incluse), y compris sous « Rien de prévu ce jour-là » | Balayer dans le vide en bas de l'écran, jour vide ou plein | ✅ |
| 2 | Bandeau de la semaine : chevrons à gauche et à droite (« Semaine précédente / suivante ») → changent la semaine affichée sans changer de jour (`TaskStore.shownWeek` / `changeWeek`, revient à la semaine du jour choisi quand il change) ; jours à `min-w-0` (~40 px de large sur un petit téléphone) | Changer de semaine : le jour, la liste et l'URL ne bougent pas ; points corrects ; toucher un jour le choisit | ✅ |
| 3 | Bandeau : jours d'un autre mois que le jour choisi atténués (`text-faint`, comme le calendrier) | Choisir le 30 octobre : les jours de novembre sont plus pâles | ✅ |
| 4 | Calendrier : aperçu du jour (titre et liste des tâches) retiré ; le reste inchangé (toucher un jour le choisit dans la feuille, « Aujourd'hui » et « Voir ce jour / Choisir ce jour »). Liam a renoncé à la fermeture au toucher | Toucher un jour : plus de liste sous le calendrier | ✅ |
| 5 | Calendrier : balayer la grille change de mois (même animation que les jours, directive partagée `SwipeDirective`) ; grille fixée à 6 rangées (même hauteur pour tous les mois) ; numéro centré dans sa case, point en bas | Balayer à gauche / à droite, les points suivent ; glisser vers le bas ferme toujours la feuille | ✅ |

Questions à trancher :
1. ~~Factorisation~~ → `SwipeDirective` (sortie `swipe`) dans `core/directives`, partagée par l'écran du jour et le calendrier.
2. ~~Calendrier~~ → légende « Jour avec des tâches » et bouton « Aujourd'hui » gardés.
3. ~~Chevrons~~ → à gauche et à droite des jours, comme demandé (jours ~40 px de large).

---

## M19 — Catégories personnalisées (proposé, à valider)

Les 5 catégories en dur (`CATEGORIES`) deviennent des données : on peut en créer, renommer, recolorer, supprimer.

- **Stockage** : table `categories` dans la base Dexie (version 2), remplie avec les 5 catégories actuelles **sous les mêmes id** : les tâches existantes n'ont rien à migrer. `Category { id, label, color, order }`. Repository + `CategoryStore` à signaux ; `categoryById` passe par le store.
- **Couleurs** : choix dans une **palette fixe** du thème (pas de sélecteur libre), pour garder le contraste du texte et des classes Tailwind écrites en entier. Palette étendue de 5 à 8 (`--td-cat-6…8`). Plusieurs catégories peuvent partager une couleur.
- **Règles** : nom obligatoire, unique (sans tenir compte des majuscules), 20 caractères au plus ; au moins une catégorie (Q5 : catégorie obligatoire).

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Maquette (page HTML) : écran « Catégories », feuille « Nouvelle / Modifier la catégorie », pastille « + » du formulaire, suppression | Maquette validée | ⬜ |
| 2 | Données : table `categories` (Dexie v2), repository, `CategoryStore` ; formulaire, cartes et calendrier lisent le store | Écran identique, base v2 visible dans les outils du navigateur | ⬜ |
| 3 | Palette étendue à 8 couleurs (tokens + `CATEGORY_COLOR_CLASSES`) | Build OK | ⬜ |
| 4 | Écran « Catégories » (liste : pastille de couleur, nom, nombre de tâches) ; feuille de création / modification (nom, couleur) | Créer, renommer, recolorer : les cartes suivent | ⬜ |
| 5 | Dans le formulaire de tâche : pastille « + Nouvelle » en fin de liste → même feuille, la catégorie créée est sélectionnée | Créer une catégorie sans quitter la tâche | ⬜ |
| 6 | Suppression : catégorie utilisée → choisir celle qui reprend ses tâches (`ion-alert` à boutons radio) ; dernière catégorie : suppression impossible | Supprimer une catégorie utilisée, les tâches changent de couleur | ⬜ |

Questions à trancher :
1. **Accès à l'écran « Catégories »** : (a) l'avatar « L » de l'en-tête (aujourd'hui sans action) ; (b) une entrée du futur menu (M12) ; (c) seulement depuis le formulaire (« Gérer »). Avis : (a) maintenant, (b) quand le menu existe.
2. **Suppression d'une catégorie utilisée** : réaffecter les tâches (avis), l'interdire tant qu'elle sert, ou supprimer aussi ses tâches ?
3. **Ordre des catégories** : réorganisables (poignée, comme les tâches) ou ordre de création ? Avis : poignée, c'est déjà connu.
4. **Maquette** : aucun écran dans `design/` → étape 1 pour la dessiner d'abord, ou on code directement avec les composants existants ?
