# Étapes du front — état d'avancement

**À lire en début de conversation.** Mis à jour à chaque étape terminée.

> **État actuel** : **M10 bis (appli web pour iPhone, D39) en cours** : étape 1 (appli installable) faite, étape 2 (mise en ligne) faite : `https://maylee.up.railway.app`, à vérifier sur l'iPhone ; bouton « Installer l'appli » sur l'écran de connexion dans le navigateur d'un téléphone (Android : télécharge l'APK ; iPhone : feuille avec les étapes). M21 (IPA) mis de côté : étapes 1 et 2 faites, build jamais compilé. M18 et **M19 (catégories personnalisées) terminés**, à vérifier par Liam. Thème sombre « Encre » en place (D8). M8 terminé, M6 et M9 mis de côté. **M10 (APK Android) terminé** ; mises à jour (`UpdateService`) : contenu web mis à jour sans réinstallation (`npm run release`), APK proposé si la partie Android change (`npm run release:apk`). **M20 (rappels) en cours** : étape 1 validée sur le téléphone, étapes 2 (page « Réglages ») et 3 (toucher une notification) codées, à vérifier (mécanique des notifications dans `core`). **Modification d'une tâche dans la même feuille que la création** (D27, remplace la page), à vérifier. **M11 (comptes et tâches dans l'API) terminé**, publié en 1.5 : API et Postgres sur Railway (`https://maylee-api.up.railway.app`), sans Kafka ; sauvegardes de la base à confirmer (Q15 dans [ROADMAP.md](../ROADMAP.md)). Sous-appli Courses : voir [shopping/ETAPES.md](../shopping/ETAPES.md).

Statuts : ✅ fait · 🔄 en cours · ⏭️ prochaine · ⬜ à faire.
Règles : une étape = un petit lot de fichiers vérifiable à l'écran (ou au build) ; les commits sont faits par Liam. Étape suivante seulement après validation de Liam. Jalons : [ROADMAP.md](../ROADMAP.md) ; construction : [SPEC.md](SPEC.md).

## Ce qui existe

- **Thème** : `theme/variables.scss` (tokens `--td-*`), styles globaux d'Ionic dans `theme/sheets.scss` (feuilles) et `theme/toggle.scss` (interrupteurs), Tailwind 4 branché dessus (`global.css`), Figtree locale, locale `fr-FR`. Utilitaires maison dans `global.css` : zones sûres (`pt-safe-*`, `pb-safe-*`, `top-safe-*`, `bottom-safe-*`) et boutons (`btn-primary`, `btn-secondary`, `btn-icon`, `btn-icon-tint`, `btn-danger`, effet d'appui compris ; ailleurs, `transition active:scale-*` dans le template), champ `input-field`, hauteur maximale d'une feuille `max-h-sheet`.
- **Thème sombre** : classe `theme-dark` sur `<html>` (`index.html`), valeurs dans `variables.scss`. Dans « Nouvelle tâche » et « Modifier la tâche », `cat-accent-N` donne aux boutons et icônes la couleur de la catégorie (`TaskFormComponent.accent`) et `accent-banner` colore l'en-tête.
- **Routes** : `/` → `/tasks/day?date=YYYY-MM-DD` (`DayPage`) ; `/tasks/settings` (`SettingsPage`) ; `/login` (`LoginPage`). Tout sauf `/login` demande un compte (`authGuard`). Paramètres reçus en `input()` (`withComponentInputBinding`).
- **Core** : `utils/date.utils.ts` (dates `YYYY-MM-DD` : `todayIso`, `isIsoDate`, `addDays`, `weekDays`, `monthDays`…) ; `services/sheet.service.ts` (`SheetService.open(component, props)` → `{ data, role }` ; `pick(component, props)` → la valeur validée ou `undefined` ; `choose(titre, options, valeur actuelle)` pour une liste de choix) ; `constants/sheet.constants.ts` (`SHEET_OPTIONS`, `SHEET_ROLES`) ; `services/alert.service.ts` (`AlertService.confirm`) ; `components/` : `sheet-header` (titre + croix qui ferme la feuille), `time-sheet` (choix d'une heure), `field-row` (ligne qui ouvre un choix), `collapsible-section` (partie repliable d'une page), `load-error` (« Chargement impossible » et « Réessayer »).
- **Données** : `model/task.model.ts` ; `services/task.service.ts` et `services/category.service.ts` appellent l'API (adresses dans `core/constants/api.constants.ts`) et ne gardent rien (D32 : ni store ni repository). `DayPage` charge jour, catégories et jours marqués par `resource()`, passe les catégories aux cartes et aux feuilles, se recharge à la fermeture d'une feuille et au retour des « Réglages » ; `category-list` charge les siennes. Cocher et réordonner changent l'écran tout de suite. **Erreurs** : `saveErrorInterceptor` prévient de tout enregistrement raté (`ToastService`), l'écran annule le changement affiché, `core/components/load-error` remplace une liste non chargée ; lire une `resource` en erreur lève une exception, donc tester `hasValue()`. **Chargement** : `ion-spinner` à la place du contenu, à côté du titre pendant un rechargement (visible après 300 ms) et dans le bouton qui enregistre ou supprime (`pending`) ; toute requête échoue après 30 s (`timeoutInterceptor`). `ion-spinner` ne suit pas la couleur du texte : lui donner une classe `text-*`.
- **Notifications** : `core/services/notification.service.ts` (`NotificationService`, APK seulement), seul à utiliser le plugin : autorisation, `replaceAll()` (efface tout puis programme), `onTap()`.
- **Rappels** : `services/reminder.service.ts` (`ReminderService`, s'appuie sur `NotificationService`) garde les réglages (`localStorage`, désactivés au départ) ; `sync()` remplace tous les rappels programmés par ceux du compte (`listPending`, lue avant l'effacement), appelé au démarrage, à la connexion et à la déconnexion (qui les efface), par `DayPage` après chaque changement et quand un réglage change ; `start()` écoute le toucher d'une notification et ouvre `/tasks/day?date=` ; `utils/reminder.utils.ts` (`buildReminders` : un par tâche avec horaire, un par jour pour les autres).
- **Écran du jour** (`pages/day`) : en-tête (`day-header` : bouton calendrier et bouton « Réglages » `settings-outline` en `primary-tint`), bandeau de la semaine collant (`week-strip`), progression (`progress-card`), « Mes tâches » (titre seul), cartes (`task-card`, poignée de réorganisation), état vide masqué pendant le chargement, bouton + (feuille « Nouvelle tâche »). Le jour vient de l'URL : bandeau, balayage et calendrier font `goToDay` (une entrée d'historique par jour ; sans date valide, `replaceUrl` avec le jour affiché). Balayage : directive partagée `core/directives/swipe` (contenu qui suit le doigt, seuil 60 px, sortie puis entrée animées, priorité 50 pour passer devant le glissement des feuilles). Bandeau : chevrons qui changent la semaine affichée (`DayPage.week`) sans changer de jour, jours d'un autre mois atténués, aujourd'hui entouré (contour violet, comme le calendrier) quand il n'est pas le jour choisi, 4 px entre les jours.
- **Formulaire** partagé `components/task-form` + `utils/task-form.utils.ts` (`createTaskForm`, `toTaskInput`) : feuille `sheets/task` (`TaskSheetComponent`, D27) pour créer, ou modifier si `task` est fournie (enregistrer, supprimer après `ion-alert`) ; elle défile si elle dépasse l'écran. Changer la date place la tâche en fin du nouveau jour.
  Présentation (D25) : titre souligné, description dans un bloc, catégories en pastilles, puis une carte à lignes (`field-row`, aussi utilisé dans « Réglages » : date, horaire, priorité) ; la priorité se choisit dans un `ion-action-sheet`.
- **Feuilles** (`sheets/`, `ion-modal` classe `sheet`, `expandToScroll: false`) : `day-picker` (grille maison de 6 rangées fixes, points des jours, balayage pour changer de mois, sans aperçu ; `fromForm` : « Choisir ce jour » au lieu de « Voir ce jour »), `time` (`ion-picker` heures/minutes). Libellés et points des jours partagés : `utils/day-cell.utils.ts`.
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
| 3 | Horaire facultatif : bouton en pointillés « Ajouter », feuille dédiée (heure de début ; durée retirée ensuite, D24) | Ajouter, modifier, retirer un horaire | ✅ |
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

Feuille « Réutiliser une tâche » (maquette `Reutiliser.dc.html`, SPECS 9.4) dans `sheets/reuse-task`, ouverte depuis « Nouvelle tâche » ; bouton « Dupliquer » de la feuille « Modifier la tâche » (SPECS 9.5). La copie est indépendante de l'originale. Hors périmètre : mention « Chaque semaine » des tâches répétées (M7).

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

## M10 — APK Android (terminé)

Q13 tranchée : **APK Android d'abord** avec Capacitor (déjà présent : `@capacitor/core` 8, `capacitor.config.ts`, appId `fr.todolist.app`), la PWA plus tard. Sur le poste : SDK Android présent ; Java installé = 25, alors que Gradle / Android attend le JDK 21 fourni avec Android Studio (à régler à l'étape 1). Les commandes qui lancent l'appli (Android Studio, émulateur, téléphone en USB) sont faites par Liam.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Plateforme Android : `@capacitor/android` (nouvelle dépendance), `npx cap add android` → dossier `front/android/` (versionné), script `build` + `npx cap sync`. README mis à jour | L'appli s'ouvre sur l'émulateur ou le téléphone, les tâches s'enregistrent et restent après fermeture | ✅ |
| 3 | Icône et écran de démarrage : une image source, déclinées pour Android (`@capacitor/assets`, outil de dev) | Icône sur l'écran d'accueil et écran de démarrage corrects | ✅ |
| 4 | APK signé : clé de signature (créée par Liam, gardée **hors du dépôt**), `versionCode` / `versionName`, build `release` → fichier `.apk` à installer. Signature lue dans `~/.gradle/gradle.properties` (`MAYLEE_STORE_FILE`, `MAYLEE_STORE_PASSWORD`, `MAYLEE_KEY_ALIAS`, `MAYLEE_KEY_PASSWORD`), `*.jks` ignorés par Git, script `npm run apk:release` | L'APK s'installe sur un téléphone (sources inconnues autorisées) | ✅ |
| 5 | Mises à jour : au démarrage et au retour dans l'appli, lecture d'un `version.json` hébergé ; `versionCode` plus grand → proposition de télécharger le nouvel APK ; sinon, `versionName` plus grand → même proposition, puis `www.zip` téléchargé et appliqué aussitôt (`@capgo/capacitor-updater`) | Les deux types de mise à jour s'appliquent, les tâches sont conservées | ✅ |

Points importants :
- **Garder la même clé de signature** pour toutes les versions : une mise à jour signée autrement oblige à désinstaller.
- Les tâches vivent dans le compte (M11) : désinstaller l'appli n'efface que la connexion et les réglages des rappels.
- Un APK ne sert qu'à Android. Pour un iPhone : M10 bis.

Questions tranchées :
1. ~~Identifiant de l'appli~~ → **`fr.liammay.todolist`** (ne peut plus changer).
2. ~~Mises à jour~~ → **(b)** : au démarrage, l'appli lit un `version.json` hébergé et propose de télécharger le nouvel APK (écartées : envoi manuel, service Capgo, Play Store). Complété par la mise à jour du contenu web seul, avec le plugin Capgo sans son service. Hébergement : **Releases GitHub** du dépôt public `BaT0uNeT/maylee`, adresse dans `src/environments/` (APK + `version.json` joints à chaque release, lus à `…/releases/latest/download/version.json`). Vérification à chaque démarrage, silencieuse sans réseau, via `CapacitorHttp`.
3. ~~Icône~~ → faite (étape 3).

PWA (ancien découpage de M10) : voir M10 bis.

---

## M11 — Comptes et tâches dans l'API ✅

Décisions D28 à D34. En ligne depuis la version 1.5 ; les tâches enregistrées sur le téléphone avant n'ont pas été importées.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Back, packages `security`, `authentication` et `users` : `V3__users.sql` (`app_user`, `user_session`), inscription, connexion, déconnexion, API protégée par jeton (Spring Security), CORS pour `PUT`, `PATCH` et `DELETE` | Sans jeton : 401 ; inscription puis `/api/recipes/weeks` avec le jeton : 200 ; après déconnexion : 401 | ✅ |
| 2a | Back, sous-package `tasks/task` : table `task` liée à l'utilisateur ; lire un jour, créer, modifier, cocher, supprimer | Deux comptes ne voient pas les tâches l'un de l'autre | ✅ |
| 2b | Back, sous-package `tasks/category` : table `category`, trois catégories de départ créées avec le compte (D30), catégorie obligatoire sur une tâche | Un nouveau compte a trois catégories ; supprimer une catégorie déplace ses tâches | ✅ |
| 2c | Back : le reste de `TaskRepository` (ordre, catégorie par défaut, jours qui ont des tâches, tâches à faire pour les rappels, nombre par catégorie) | Chaque opération du front a son équivalent | ✅ |
| 3a | Front : écran de connexion et d'inscription animé (D31, [planche](../../design/screens/Connexion.dc.html)), `features/login/pages/login`, route `/login`, sans l'API ; personnage dansant en pixel art (`PixelDancerComponent`) | `/login` : les deux onglets, l'œil du mot de passe, les animations | ✅ |
| 3b | Front : envoi du formulaire (`AuthService`, `apiUrl` dans `environment`, `provideHttpClient`), erreurs sous les champs, animation de réussite, jeton gardé dans `localStorage` | Mauvais mot de passe, mauvais code, identifiant pris, API arrêtée ; bon compte : l'écran du jour s'ouvre | ✅ |
| 3c | Front : jeton sur chaque appel (`authInterceptor`), `/login` sans compte et tâches si déjà connecté (`authGuard`, `guestGuard`), « Se déconnecter » en bas du menu des modules | Sans compte : `/login` ; on reste connecté au rechargement ; après déconnexion, le bouton retour reste sur `/login` | ✅ |
| 4a | Front : catégories dans l'API ; retour à `/login` si l'API refuse le jeton (401) | « Réglages » : créer, modifier, réordonner, supprimer, catégorie par défaut ; tout reste après rechargement | ✅ |
| 4b | Front : tâches dans l'API, stockage local et tâches fictives retirés, puis stores et repository (D32) ; tâches oubliées à la déconnexion ; rappels lus avant d'être annulés, effacés à la déconnexion | Tout l'écran du jour marche avec l'API ; deux comptes ont chacun leurs tâches ; dans l'APK, plus de rappel après déconnexion | ✅ |
| 5 | Erreurs : message en haut de l'écran et retour en arrière si l'enregistrement échoue (la feuille reste ouverte avec la saisie) ; « Chargement impossible » et « Réessayer » si le chargement échoue | API arrêtée : message clair au lancement, en changeant de jour, en cochant, en réordonnant et en créant une tâche ; « Réessayer » une fois l'API relancée | ✅ |
| 6 | Déploiement de l'API et de Postgres en HTTPS, sans Kafka | L'APK se connecte depuis le téléphone | ✅ |

### Étape 6 — Mise en ligne sur Railway

API et Postgres seulement (offre Hobby) ; Kafka s'ajoutera au même projet à l'étape 11 du [back](../back/ETAPES.md).

| # | Qui | Étape | À vérifier | Statut |
|---|---|---|---|---|
| 6a | Claude | Kafka coupable par `KAFKA_ENABLED` (`true` par défaut) : ni écoute ni création de topics (`spring.kafka.listener.auto-startup`, `spring.kafka.admin.auto-create`) ; port lu dans `PORT`, puis `API_PORT` | `KAFKA_ENABLED=false`, broker arrêté : l'API démarre sans erreur Kafka et `/actuator/health` répond `UP` ; sans la variable : comme avant | ✅ |
| 6c | Claude | `back/prod/`, réservé à la mise en ligne : `Dockerfile` (argument `MODULE`, `maylee-api` par défaut, réutilisé à l'étape 11 du back) et `Dockerfile.dockerignore` (`.env`, `flyers/`, `target/`) | L'image se construit depuis `back/` et l'API démarre dedans | ✅ |
| 6d | Liam, guidé | Projet Railway à Amsterdam : Postgres, API depuis GitHub (dossier `/back`), variables, domaine HTTPS, contrôle de santé, sauvegardes, plafond de dépenses | `https://…/actuator/health` répond `UP` ; `/api/tasks` sans jeton : 401 | ✅ |
| 6e | Claude, puis Liam | Adresse de l'API dans `environment.prod.ts` ; APK construit en local et installé **sans le publier**, après avoir recopié les tâches à garder | Sur le téléphone : inscription, tâches, glisser-déposer au doigt, rappels, plus de rappel après déconnexion | ✅ |
| 6f | Liam donne son accord | Publication : `npm run release` suffit (dans `front/android`, seul le numéro de version a changé depuis la 1.4.1) | La mise à jour s'applique et l'appli se connecte | ✅ |
| 6g | Claude | Fin de M11 : ROADMAP, ETAPES, DECISIONS, README | — | ✅ |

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

## M19 — Catégories personnalisées ✅

Les 5 catégories en dur deviennent des données : on peut en créer, renommer, recolorer, réordonner, supprimer. Pas de maquette : on réutilise les briques existantes (lignes au style des cartes, pastilles du formulaire, feuilles) et Liam valide à l'écran.

- **Stockage** : table `categories` de la base Dexie (version 2). Les 5 catégories actuelles gardent leurs id : aucune tâche à migrer. Base neuve : `populate` ; base existante (téléphone) : `upgrade` de la v2 qui les ajoute. `Category { id, label, color, order }`, lues via `TaskRepository` (seule couture).
- **Chargement** : `CategoryStore` chargé une fois avant le premier écran (`provideAppInitializer`) ; `categoryById` reste synchrone.
- **Couleurs** : palette fixe de 8 couples fond / texte du thème, pas de sélecteur libre. On enregistre le numéro de couleur : changer la palette ou le thème suffit pour tout mettre à jour. Plusieurs catégories peuvent partager une couleur.
- **Règles** : nom obligatoire, unique (sans tenir compte des majuscules), 20 caractères au plus ; au moins une catégorie (Q5).

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Données : table `categories` (Dexie v2, `populate` + `upgrade`), `listCategories` dans le repository, `CategoryStore` chargé au démarrage ; cartes et formulaire lisent le store | Écran identique ; table `categories` visible dans les outils du navigateur, y compris sur une base déjà remplie | ✅ |
| 2 | Palette étendue à 8 couleurs (tokens `--td-cat-6…8` : jaune, turquoise, ardoise ; `@theme` ; `CATEGORY_COLOR_CLASSES`) ; contraste accent / fond ≥ 6:1 pour les 8 | Build OK | ✅ |
| 3 | Formulaire de tâche : pastilles qui passent à la ligne, pastille « + Nouvelle » (pointillés) en fin de liste → feuille `sheets/category` « Nouvelle catégorie » : nom (20 max, compteur, « Cette catégorie existe déjà »), 8 pastilles de couleur (première couleur libre par défaut) ; `createCategory` (fin de liste), la catégorie créée est sélectionnée | Créer une catégorie sans quitter la tâche ; nom déjà pris refusé | ✅ |
| 4 | Page `/tasks/categories` ouverte par l'avatar « L » (libellé « Catégories ») : lignes teintées (nom, « Aucune tâche / 1 tâche / n tâches » via `i18nPlural`, chevron), bouton « Nouvelle catégorie » ; toucher une ligne → `CategorySheetComponent` en modification (entrée `category`, « Modifier la catégorie », « Enregistrer ») ; `updateCategory`, `countTasksByCategory` | Renommer, recolorer : les cartes suivent | ✅ |
| 5 | « Supprimer la catégorie » dans la feuille en modification (masqué s'il n'en reste qu'une) ; catégorie utilisée → `ion-alert` « n tâches utilisent cette catégorie. Les déplacer vers : » (boutons radio, la première cochée), sinon simple confirmation ; `deleteCategory` (tâches réaffectées puis catégorie supprimée, une transaction), `TaskStore.replaceCategory` pour l'écran ; nombres de tâches rechargés. Boutons « Nouvelle » / « Nouvelle catégorie » en `primary-tint` sans contour | Supprimer une catégorie utilisée, les tâches changent de couleur | ✅ |
| 6 | Réorganisation par poignée (comme les tâches : `ion-reorder-group`, poignée à gauche de chaque ligne) ; `CategoryStore.move` puis `reorderCategories` ; l'ordre est celui des pastilles du formulaire. Grille de 2 colonnes écartée (`ion-reorder-group` ne réordonne qu'en vertical) : on garde la liste | Déplacer, recharger : l'ordre est conservé | ✅ |
| 7 | Catégorie par défaut : interrupteur « Catégorie par défaut » dans la feuille (création et modification), une seule à la fois (`setDefaultCategory`, champ `isDefault` sans changer le schéma) ; mention « Par défaut » sous le nom dans la liste ; présélectionnée dans « Nouvelle tâche » (`CategoryStore.defaultCategory`). Aucune au départ ; supprimer la catégorie par défaut → plus de défaut. Aussi : ombre rectangulaire d'`ion-reorder` retirée (`global.css`), bouton « Nouvelle catégorie » réduit (arrondi, centré) | Choisir une catégorie par défaut : « Nouvelle tâche » la présélectionne | ✅ |

Décisions : accès par l'avatar « L » (puis entrée du menu en M12) ; suppression avec réaffectation des tâches ; ordre par poignée ; pas de maquette.

---

## M20 — Rappels

Notifications locales programmées par le téléphone (`@capacitor/local-notifications` 8), appli fermée comprise. APK seulement ; hors maquette. Publier avec `npm run release:apk` (la partie Android change).

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Plugin, permission demandée à l'activation, heure exacte (`USE_EXACT_ALARM`), icône du logo (en nuances de blanc sur violet, et en couleur à droite), canal « Rappels » ; rappel à l'heure de la tâche, 9 h sans horaire | Appli fermée, écran éteint : la notification arrive à l'heure ; tâche cochée, supprimée ou déplacée : le rappel suit ; il survit à un redémarrage | ✅ |
| 2 | Page `/tasks/settings` « Réglages » (roue dentée de l'en-tête, D26) : interrupteur « Rappels » pour toutes les tâches à faire, délai des tâches avec horaire (à l'heure, 10 min, 30 min, 1 h avant), heure des tâches sans horaire (une notification par jour) ; catégories (`components/category-list`) sur la même page. Rappel retiré du formulaire, des cartes et du modèle | Activer, changer les délais : les notifications suivent ; plusieurs tâches sans horaire = une seule notification | 🔄 |
| 3 | Toucher la notification ouvre le jour de la tâche | Appli fermée comme ouverte, le bon jour s'affiche | 🔄 |

Plus tard : bouton « Terminé » dans la notification, résumé du matin. Avec M7 : programmer les occurrences des 2 prochaines semaines.

---

## M21 — IPA iPhone (mis de côté, D39)

Un fichier `Maylee.ipa` donné à la personne, sans App Store ni TestFlight (D35). `npm run release` ne change pas : la release publiée déclenche le build iOS sur GitHub Actions.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Projet iOS : `@capacitor/ios` (nouvelle dépendance), dossier `front/ios/` versionné, icône et écran de démarrage. README mis à jour | Le dossier est créé, l'APK se construit toujours | ✅ |
| 2 | Code compatible iPhone : canal de notifications réservé à Android, son des rappels, mise à jour native vers l'IPA au lieu de l'APK, `version-ios.json`, apparence sombre imposée (barre d'état lisible) ; `capacitor://localhost` ajouté à `CORS_ALLOWED_ORIGINS` sur Railway (Liam) | Rien ne change sur Android | ✅ |
| 3 | `.github/workflows/ios.yml` : à la publication d'une release, contenu web et numéro de version repris de `www.zip` et `version.json`, `xcodebuild` sans signature, puis `Maylee.ipa` et `version-ios.json` joints à la release ; lancé à la main : IPA d'essai du code de la branche, sans rien publier | L'essai produit un IPA ; à la release suivante, les deux fichiers y sont | 🔄 |
| 4 | Signature avec un identifiant Apple gratuit (D38) et installation sur l'iPhone, puis renouvellement automatique tous les 7 jours | Connexion, tâches ; rappels à l'heure et avec le son, appli ouverte, en arrière-plan et fermée ; toucher un rappel ouvre le bon jour, appli fermée comprise | ⬜ |
| 5 | Mises à jour sur l'iPhone, avec deux releases d'essai (`release`, puis `release:apk`) | L'appli propose les deux ; le contenu web s'installe seul, l'IPA se télécharge | ⬜ |

Points importants :
- **Garder `@capacitor/ios`, `android`, `core` et `cli` à la même version** (8.5.2) : les versions suivantes d'`ios` demandent un `core` plus récent.
- L'iPhone lit `version-ios.json`, ajouté après l'IPA : une mise à jour n'est jamais proposée avant que son fichier existe.
- iOS garde au plus 64 notifications programmées par appli : on programme les 64 plus proches, les suivantes au prochain lancement ou changement de tâche.
- **Pousser avant de publier** : la partie native iOS est construite depuis le tag, pas depuis le PC.
- iOS n'installe pas un IPA non signé : l'étape 4 est obligatoire. Une mise à jour native demande de réinstaller l'IPA, comme l'APK.

---

## M10 bis — Appli web pour iPhone

La même appli, ouverte dans Safari puis ajoutée à l'écran d'accueil (D39) : icône, plein écran, notifications (iOS 16.4 ou plus). L'APK ne change pas.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Appli installable : `@angular/service-worker` (nouvelle dépendance), manifeste, icônes du logo ; service worker jamais activé dans l'APK | Build OK, l'APK se construit toujours | ✅ |
| 2 | Mise en ligne sur Railway (D40) : service séparé `maylee-web` (`front/prod/`) qui récupère seul le `www.zip` de la dernière release ; adresse ajoutée à `CORS_ALLOWED_ORIGINS` (Liam) | Sur l'iPhone : installation depuis Safari, connexion, tâches, affichage | 🔄 |
| 3 | Mises à jour : même message que sur Android, puis rechargement (`UpdateService`) | Une release d'essai est proposée et s'applique | ⬜ |
| 4 | API : abonnement d'un appareil aux rappels et ses réglages (nouvelle table), clés d'envoi dans les variables de Railway, bibliothèque de push (nouvelle dépendance) | Un appareil abonné reçoit une notification d'essai | ⬜ |
| 5 | API : envoi des rappels à l'heure, mêmes règles que sur Android, heure de Paris | Appli fermée : le rappel arrive ; rien pour une tâche cochée, déplacée ou supprimée | ⬜ |
| 6 | Front : « Rappels » dans Réglages abonne l'iPhone ; toucher une notification ouvre le bon jour ; désabonnement à la déconnexion | Même comportement que sur Android | ⬜ |

Points importants :
- iOS ne demande l'autorisation des notifications que si l'appli est sur l'écran d'accueil, et après un toucher.
- Les étapes 4 et 5 redéploient l'API : ne pousser `back/` que quand tout ce qu'il contient est prêt.
