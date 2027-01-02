# Décisions

Toutes les décisions du projet, au même endroit. Une décision prise en cours de route s'ajoute ici ; les questions encore ouvertes sont dans [ROADMAP.md](ROADMAP.md).

Préfixes : **D** projet et front des tâches · **Q** questions tranchées du front des tâches · **S** Courses · **K** back des recettes (Kafka).

## Projet (D)

Prises par Liam ou validées par lui le 3 octobre 2026, sauf mention contraire.

| # | Décision | Raison |
|---|---|---|
| D1 | Techno : **Ionic + Angular** | Choix de Liam : techno en vogue, il connaît Angular, il veut apprendre Ionic. |
| D2 | Appli **individuelle**, partagée avec quelques personnes | Pas de grand public : pas de store nécessaire. |
| D3 | Diffusion **APK Android** d'abord (Capacitor, sans store), PWA ensuite *(révisé, Q13)* | Choix de Liam. Au départ : PWA d'abord, pour des mises à jour instantanées. |
| D4 | **Pas de back-end en phase 1** | Données locales ; le back vient ensuite. La conséquence assumée : pas de synchro, et pas de rappels appli fermée hors APK (D23). |
| D5 | **Monolithe modulaire** (un front, un back) à terme | Ni applis séparées à fusionner, ni microservices (disproportionné pour un développeur seul avec peu d'utilisateurs). |
| D6 | Back futur : **Spring Boot** (probable) | Stack maîtrisée par Liam. À confirmer au moment de la phase 2. |
| D7 | Design **vif et dynamique**, pas sobre | Demande de Liam après la première maquette (qui était plus sobre). |
| D8 | **Toute l'appli est sombre**, thème « Encre » : fond bleu-gris, boutons et sélections en blanc, cartes aux couleurs vives, violet réservé à la carte de progression *(révisé le 24/12/2026)* | Demande de Liam, après essais. Le thème clair reste dans `:root` ; retirer `theme-dark` de `index.html` y revient. |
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
| D20 | Liste de courses **dans l'API `maylee-api`**, sans stockage local (le 25/12/2026) | Les recettes y sont déjà et les tâches y passeront en phase 2. |
| D21 | Recettes colorées par **type de plat** (`dishType`, 5 valeurs) renvoyé par le back | Pas de photo de recette ; couleur liée à une donnée écrite sur la carte. |
| D22 | **Mises à jour de l'appli** : contenu web remplacé sans réinstallation (`@capgo/capacitor-updater`, sans le service Capgo), APK proposé seulement si la partie Android change ; fichiers dans les releases GitHub | Choix de Liam : ne pas repasser par un APK à chaque version. |
| D23 | **Rappels par notifications locales** (APK), sans back, réglés une fois pour **toutes les tâches à faire** : délai au choix avant l'horaire ; sans horaire, une seule notification par jour à l'heure choisie | Le téléphone les programme lui-même. Pas de rappel par tâche : plus simple (Liam, 25/12/2026). PWA et iPhone : push et back, en phase 2. |
| D24 | **Pas de durée ni d'heure de fin** : une tâche a au plus une heure de début | Demande de Liam (25/12/2026). |
| D25 | **Formulaire de tâche en lignes** (s'écarte de la maquette) : pastilles pour les catégories seulement, une carte à lignes pour les réglages, un seul bouton plein | Trop de rectangles arrondis empilés. Validé par Liam sur un dessin. |
| D26 | **Page « Réglages »** ouverte par la roue dentée de l'en-tête : rappels et catégories sur la même page, plus de page « Catégories » ; réglages des rappels dans le `localStorage` | Un seul endroit pour les réglages. Demande de Liam. |
| D27 | **Une seule feuille du bas pour créer et modifier une tâche** (s'écarte de la maquette, qui prévoit une page pour la modification) | Même formulaire, trop court pour un écran entier ; même fonctionnement que les catégories. Validé par Liam (25/12/2026). |
| D28 | **Tâches et catégories dans `maylee-api`** (module `tasks`, REST, sans Kafka) ; **connexion obligatoire**, pas de hors ligne ; Dexie retiré, sans importer les tâches du téléphone | Validé par Liam (27/12/2026). Pas de file d'attente ni de conflits à gérer. |
| D29 | **Comptes** : identifiant + mot de passe, inscription avec un **code d'invitation**, sans e-mail (oubli : mot de passe réinitialisé en base) ; jeton aléatoire par appareil, valable 30 jours après la connexion (`TOKEN_VALIDITY`), enregistré haché en base, envoyé dans l'en-tête `Authorization` ; Spring Security | Quelques proches, mais une API publique. Un jeton en base se révoque en supprimant une ligne, contrairement à un JWT. Validé par Liam (27/12/2026). |
| D30 | **Trois catégories de départ** pour un nouveau compte : Santé, Travail, Sport | Une tâche exige une catégorie : le compte est utilisable tout de suite. Demande de Liam (27/12/2026). |
| D31 | **Connexion et inscription sur un seul écran** : bandeau neutre (`primary-tint`) dont la teinte évolue lentement, avec des bulles colorées animées en continu, feuille avec deux onglets | Choisi par Liam entre trois pistes (27/12/2026). Planche : `design/screens/Connexion.dc.html`. |
| D32 | **Ni store ni repository dans le front des tâches** : `TaskService` et `CategoryService` appellent l'API, chaque écran charge ce qu'il affiche | Demandé par Liam (27/12/2026). Une seule source de données depuis D28 : ces couches ne servaient plus. Les réglages des rappels restent sur l'appareil, car ils dépendent de l'autorisation donnée au téléphone. |
| D33 | **Pas de limite de tentatives** sur la connexion et l'inscription | Choix de Liam (27/12/2026) : quelques proches seulement ; un code d'invitation et des mots de passe longs suffisent. |
| D34 | **API et Postgres hébergés sur Railway** (offre Hobby, 5 $/mois avec 5 $ d'usage inclus), Kafka coupé (`KAFKA_ENABLED=false`) | Choix de Liam (27/12/2026). Moins cher que Render, rien à administrer contrairement à un VPS, et Kafka pourra rejoindre le même projet (K7). Estimation : 5 à 6,50 $/mois. |
| D35 | *(Remplacée par D39)* **iPhone : fichier IPA donné à la personne**, sans App Store ni TestFlight, construit par GitHub Actions à chaque release ; mises à jour proposées dans l'appli, comme sur Android (D22) | Choix de Liam (28/12/2026). Pas de Mac : Xcode tourne sur un runner macOS, gratuit pour un dépôt public. |
| D36 | **Liste de courses dans l'API dès C2** (module `shopping`, REST), sans store dans le front : `ShoppingItemService` appelle l'API et l'onglet Liste charge la liste | Demandé par Liam (28/12/2026). Même fonctionnement que les tâches (D32) ; un store en mémoire n'aurait servi qu'en attendant. |
| D37 | **Logo : créature verte en pixel art qui serre une pièce « M »** (48 × 48 px, à agrandir d'un facteur entier) | Choisi par Liam entre plusieurs pistes (28/12/2026). La créature danse aussi sur l'écran de connexion. Images sources dans `front/assets/` (non livrées dans l'appli) : `logo/`, `logo/variantes/`, et `draven/` pour l'ancien logo et l'ancien danseur. |
| D38 | *(Remplacée par D39)* **IPA signé avec un identifiant Apple gratuit**, installé avec **SideStore** et renouvelé tous les 7 jours depuis l'iPhone ; renouvellement à automatiser | Choix de Liam (28/12/2026) : pas de compte développeur à 99 $/an. L'iPhone n'est pas sur le Wi-Fi du PC, ce qu'exige AltStore. |
| D39 | **iPhone : appli web** installée sur l'écran d'accueil depuis Safari, rappels envoyés par l'API (push web) ; Android garde son APK | Choix de Liam (28/12/2026). Un IPA gratuit demande un outil tiers et un renouvellement tous les 7 jours ; l'appli web est gratuite et sans entretien. Le projet iOS reste dans le dépôt, sans build automatique. |
| D40 | **Appli web hébergée sur Railway**, dans un service séparé de l'API, avec le `www.zip` de la dernière release | Validé par Liam (28/12/2026). Même endroit que l'API ; publiée avec `npm run release`, pas à chaque push. |
| D41 | **Mode admin** : colonne `is_admin` sur le compte, changée seulement en base ; routes `/api/admin/**` réservées (403 sinon) ; bouton dans l'en-tête de Courses, visible pour un admin, qui relance les recettes (K12) après une confirmation | Validé par Liam (02/01/2027). Pas de feuille « Administration » : trop pour une seule action. |

## Front des tâches

### Questions tranchées (Q)

| # | Question | Décision |
|---|---|---|
| Q4 | État vide d'une journée | Carte de progression masquée + « Rien de prévu ce jour-là » / « Appuie sur + pour ajouter une tâche » |
| Q5 | Catégorie par défaut | **Aucune présélection** : « Créer la tâche » reste désactivé tant qu'aucune catégorie n'est choisie ; depuis M19, une catégorie par défaut facultative est présélectionnée |
| Q6 | Rappel en phase 1 | **Actif dans l'APK**, réglé dans « Réglages » (D23, D26) |
| Q7 | Langue des commentaires et des commits | **Français** pour les deux |
| Q10 | Dexie | Accepté (M3), puis **retiré** (D28). date-fns : encore ouvert, voir [ROADMAP.md](ROADMAP.md) |
| Q12 | Jour affiché dans l'URL | **Paramètre `?date=YYYY-MM-DD`** sur `/tasks/day` ; chaque changement de jour **ajoute une entrée d'historique** (le retour remonte les jours) |
| Q8 | Export / import JSON des données ? | **Non** : pas jugé utile |
| Q13 | APK au lieu de la PWA ? | **APK Android d'abord** (Capacitor), PWA plus tard. Découpage dans [front/ETAPES.md](front/ETAPES.md) (M10) |
| Q14 | Défilement de l'écran principal | **Bandeau de la semaine collant** en haut ; en-tête, progression et tâches défilent |

### Décisions prises en cours de route

- **Titre de l'écran** : « Hier », « Aujourd'hui », « Demain », sinon « Vendredi 9 octobre » (M2).
- **Priorité sur la carte** : 3 points (pleins selon la priorité) à la place des 3 barres de la maquette, avec libellé accessible « Priorité haute »… (M2).
- **Carte de progression** : pas de cercle décoratif en fond (M2).
- **Pastilles de catégorie du formulaire** : neutres (blanc, contour) ; la sélectionnée prend la teinte de sa catégorie avec texte et contour d'accent, au lieu du fond plein de la maquette (M4).
- **Calendrier** : grille mensuelle maison plutôt qu'`ion-datetime` (point sous le numéro, cellules de 48 px). Ouvert depuis un formulaire : même feuille sans aperçu, boutons « Aujourd'hui » et « Choisir ce jour » (M5).
- **Réorganisation** : pas de mode « Réorganiser » ni de ↑ ↓ ; une poignée à gauche de chaque carte, à maintenir puis faire glisser (M8).
- **Date longue de l'en-tête** : affichée seulement quand le titre est « Hier », « Aujourd'hui » ou « Demain » (M2).
- **Changer de jour par balayage** sur l’écran du jour (gauche : jour suivant, droite : jour précédent), ajout hors maquette demandé par Liam.
- **Bandeau de la semaine** : chevrons qui changent la semaine affichée sans changer de jour ; jours d'un autre mois que le jour choisi atténués (M18) ; aujourd'hui entouré d'un contour à la couleur principale, comme dans le calendrier.
- **Calendrier** : sans aperçu des tâches du jour ; grille de 6 rangées fixes ; balayage pour changer de mois (M18).
- **Catégories personnalisées** (M19) : palette fixe de 8 couleurs (numéro de couleur enregistré, pas de sélecteur libre) ; liste dans la page « Réglages » (D26) ; supprimer une catégorie utilisée = choisir celle qui reprend ses tâches ; ordre par poignée (liste, pas de grille : `ion-reorder` est vertical seulement) ; catégorie par défaut facultative, présélectionnée dans « Nouvelle tâche » (sans elle, Q5 s'applique : aucune présélection) ; pas de maquette.

## Courses (S)

| # | Question | Décision |
|---|---|---|
| S1 | Changer de module | Menu ouvert par un bouton de l'en-tête ; Courses en premier et ouverte au lancement (demande de Liam, 02/01/2027) |
| S2 | Place du bouton du menu | À gauche du titre, dans Tâches comme dans Courses |
| S3 | Stockage de la liste | Dans l'API (D20), sans store dans le front (D36) |
| S4 | Détail d'une recette | Page plein écran avec retour |
| S5 | Thème | Sombre (Encre), le même que les Tâches (D8) |
| S6 | Couleur des cartes de recette | Champ `dishType` renvoyé par le back ; dans la liste, lignes sur fond neutre, couleur de la catégorie (S15) sur l'icône et la case à cocher seulement : 20 à 30 fonds colorés seraient trop chargés ; la recette d'origine reste écrite sous le nom |
| S7 | États de l'onglet Recettes | Dans le plan de Courses ; tirer pour recharger et pastille utilisateur au branchement de l'API |
| S8 | Couleur du menu | Panneau sombre partout, y compris ouvert depuis Tâches |
| S9 | Liste sans réseau | Pas de hors ligne, comme les tâches (D28) : une modification échoue avec un message |
| S10 | Liste et comptes | Listes personnelles, sans partage entre comptes ; plusieurs par personne (S17) |
| S11 | Fusion des quantités | Dans l'API, en une transaction, pour la saisie comme pour les ingrédients d'une recette ; le front découpe seulement la saisie libre. Total dans la plus grande des deux unités ; un article sans quantité compte pour un : « pain » puis « pain » donne 2, mais « farine » et « farine 500 g » restent séparés. Demande de Liam (02/01/2027) |
| S12 | Ajouter un article | Bouton « + » en bas à droite, comme dans Tâches, qui place le curseur dans le champ ; suggestions dès la première lettre, texte tel quel en premier ; champ en pastille corail. Demande de Liam (28/12/2026), planche `Liste.dc.html` |
| S13 | Source des suggestions | Table `product` dans l'API : 234 produits courants communs à tous, plus les produits saisis par chaque compte, gardés même quand l'article est supprimé ; le front les charge une fois et filtre sur place, sans accents ni majuscules |
| S14 | Lien entre article et produit | Clé étrangère `product_id` : le nom n'est écrit que dans `product`. Demande de Liam (28/12/2026). Singulier et pluriel donnent le même produit (« tomate » → « Tomates »), le produit commun d'abord (02/01/2027) |
| S15 | Catégories des aliments | Portées par le produit, pas par l'article. Dix, fixes : Fruits et légumes (vert), Pain et viennoiseries (orange), Viandes et charcuterie (rose), Poissons (bleu), Crèmerie et œufs (jaune), Épicerie (violet), Boissons (turquoise), Surgelés (bleu), Maison et hygiène (ardoise), Autre (ardoise). Pâtes à tarte et à pizza en Crèmerie (rayon frais). Seuls les produits saisis par le compte changent de catégorie : les autres sont communs à tous. Validé par Liam (28/12/2026) |
| S16 | Feuille du bas pour un article | Pour modifier seulement (quantité, catégorie), en touchant la ligne ; l'ajout reste dans le champ, plus rapide pour saisir plusieurs articles d'affilée. Validé par Liam (28/12/2026). Quantité dans un seul champ, unité libre (« 2 boîtes ») : ni boutons ni liste d'unités (31/12/2026) |
| S17 | Plusieurs listes | Nom de la liste en titre au-dessus du champ, avec un bouton « Mes listes » qui ouvre une feuille. La semaine se choisit dans l'onglet Recettes seulement : une liste ne dépend pas d'une semaine. L'appli rouvre la dernière liste utilisée sur l'appareil ; produits suggérés communs à toutes les listes ; fusion à l'intérieur d'une liste ; confirmation avant de supprimer une liste, la dernière ne se supprime pas ; « Ajouter à la liste » d'une recette laisse choisir la liste (02/01/2027). Validé par Liam (28/12/2026) |
| S18 | Recettes choisies | Troisième onglet « À cuisiner » ; les trois onglets sont sans icône, faute de place à 360 px. « Ajouter à la liste » ajoute les ingrédients et range la recette dans l'onglet, en un seul geste ; le bouton est ensuite désactivé (« Ajouté à la liste ») tant que la recette est à cuisiner, pour ne pas doubler les quantités. Une recette y reste, même après le jeudi, jusqu'à être cochée (« Cuisinées », effacées le jeudi suivant, quand la semaine change) ou retirée (avec confirmation, sans toucher à la liste). Pas de planning par jour. Validé par Liam (02/01/2027), planche `Cuisiner.dc.html` |
| S19 | Chercher une recette | Page à part « Toutes les recettes », ouverte par une ligne au-dessus de la semaine : un champ dans la semaine laisserait croire qu'on ne cherche que dans celle-ci. Un seul champ, par plat ou par ingrédient ; toutes les semaines, les plus récentes d'abord, filtrées dans le front comme les produits (S13) ; un plat proposé plusieurs fois n'apparaît qu'une fois, le plus récent. Promos et coupons masqués pour une semaine passée, dans le détail aussi. Validé par Liam (02/01/2027), planche `Recherche.dc.html` |
| S20 | Portions d'une recette | Boutons − et + dans le détail, au moins une portion ; quantités recalculées dans le front, gardées exactes (« 1,5 ») pour s'additionner juste. La liste reçoit ces quantités et « À cuisiner » garde les portions choisies ; les changer ensuite ne modifie pas la liste. Validé par Liam (02/01/2027), planche `Detail.dc.html` |
| S21 | Articles par défaut | Propres à chaque compte, gérés dans une page « Réglages » de Courses. Rangés dans une liste cachée, une par compte (`is_default` sur `shopping_list`) : mêmes articles et mêmes règles que les autres listes (S11), sans code en double. Écartés : une table à part, et un booléen sur le produit (les produits communs sont partagés par tous les comptes). Copiés dans la liste à sa création : les changer ensuite ne modifie pas les listes existantes. Au choix avec un interrupteur, activé au départ, pour une liste créée à la main, toujours pour celle de la semaine. Un article d'une liste se déclare aussi « par défaut » depuis sa feuille, avec sa quantité du moment ; ensuite, la quantité par défaut se change dans « Réglages » seulement. Demande de Liam (02/01/2027) |
| S22 | Liste de la semaine | Créée par l'API pour chaque compte quand les recettes de la semaine en cours arrivent par Kafka, et nommée d'après le jeudi, premier jour des promos (« Semaine du 7 janvier ») ; l'onglet Recettes affiche aussi ses semaines du jeudi au mercredi. Une seule fois par semaine : des recettes régénérées ne recréent pas une liste supprimée. L'appli l'ouvre une fois, puis rouvre la dernière utilisée (S17). Demande de Liam (02/01/2027) |
| S23 | Référence Lidl d'un produit | Numéro à 8 chiffres de la fiche du produit sur lidl.fr, affiché sous le nom dans la liste, panier compris, jamais dans les suggestions. Les produits Lidl (sans l'animalerie) s'ajoutent aux produits communs (S13), avec la marque dans le nom (« Mozzarella Milbona ») ; « Mozzarella » reste proposé, sans référence. Écarté : donner une référence aux 234 produits courants, 14 seulement ont le même nom qu'un produit Lidl. Demande de Liam (02/01/2027), planche `Liste.dc.html` |

## Back des recettes (K)

| # | Sujet | Décision |
|---|---|---|
| K1 | Emplacement | ✅ Dossier `back/` dans ce dépôt, tags `back-etape-N` |
| K2 | Qui écrit quoi | ✅ Claude écrit le code, une sous-étape à la fois, en expliquant chaque choix ; Liam génère les applis avec Initializr, lance, observe et casse |
| K3 | D5 : « monolithe modulaire, pas de microservices » | ✅ Exception assumée pour apprendre (D18) : `maylee-api` reste le seul back appelé par le front (monolithe modulaire : module `recipes`, puis `tasks`), les workers sont des programmes séparés reliés par Kafka |
| K4 | Tests | ✅ Aucun |
| K5 | Création des projets | ✅ Spring Initializr, sans corrigé |
| K6 | IA | Mistral essayé le 08/12/2026 : HTTP 402, l'API demande l'offre payante « Pay-As-You-Go » sur le plan gratuit (plus d'offre « Experiment »). Retenu pour l'instant : **Groq gratuit**, `openai/gpt-oss-120b` (30 requêtes/min, **8 000 tokens/min**, 200 000 tokens/jour). Mistral et Groq passent par le même `ChatLlmClient` (API « chat completions »), un bloc par fournisseur dans `maylee-llm.yml`. N'envoyer que le prospectus public et des préférences anonymes : l'offre gratuite peut servir à entraîner les modèles |
| K7 | Hébergement | ✅ Railway (étape 11) |
| K8 | Tables enrichies à partir de `recipe_suggestion` (`recipes` en `jsonb`) | À trancher quand un besoin arrive (liste de courses par ingrédient, favoris, recherche). Options : vue SQL sur le `jsonb` ; tables normalisées écrites par le même listener, dans la même transaction ; 2e listener dans un autre groupe, avec sa propre table. Les données de l'utilisateur (favoris, ingrédients cochés) vont toujours dans une table à part qui pointe vers `(user_id, week_id, recipe.id)`, car un rejeu écrase la projection. Exception : une recette choisie (S18) est copiée au moment du choix, car une semaine régénérée réutilise les mêmes identifiants pour d'autres recettes |
| K9 | Prospectus trop long pour le quota de l'IA | Prospectus entier : ~71 600 caractères, ~27 700 tokens → Groq répond 413 (limite 8 000 tokens/min). ✅ Filtre par page dans le fetcher (`FileFlyerSource`) : 30 pages alimentaires sur 83, ~33 700 caractères, encore ~13 000 tokens → toujours 413. ✅ Option (b) retenue le 08/12/2026 : nettoyage dans `FileFlyerSource`, 17 150 caractères (−76 % au total), ~6 600 tokens estimés : sous la limite, de peu. Options écartées pour l'instant : (a) découper le texte en morceaux dans `ChatLlmClient` (~10 000 caractères, attente `retry-after` sur 429, un seul `PromosExtracted`) : fiable, ~4 min par prospectus, un produit à cheval sur deux morceaux peut être perdu ou lu deux fois ; (c) retirer aussi les pages de marketing pur : gain faible, règles fragiles ; (d) découper dans le fetcher, un message par morceau : il faudrait rassembler les morceaux ensuite (état), trop lourd pour l'instant ; (e) Mistral en « Pay-As-You-Go » (de l'ordre du centime par prospectus, à vérifier) avec une limite de dépenses : plus de quota par minute, mais payant |
| K10 | Recettes communes ou par utilisateur | ✅ Le 08/12/2026 : **une liste de recettes commune par semaine, plus de planner**. Le planner envoyait à l'IA les mêmes promos et réglages pour chaque utilisateur : N appels identiques (429 sur Groq dès 5 utilisateurs), et une variété due au hasard du modèle, pas une personnalisation. Le generator lit `recipes.promos.items` et fait un seul appel par semaine : liste variée, publiée dans `recipes.generated` (clé `weekId`). `recipes.requests`, `RecipeRequest` et `recipes.suggested` disparaissent. L'API stocke une ligne par recette (table `recipe`, semaine en colonne) et personnalise à la lecture : filtre SQL selon le profil (colonnes ou tables à ajouter le moment venu, ex. végé, sans porc), tri selon les favoris et repas appréciés, quantités mises à l'échelle des portions par calcul. Étape 9 (topic compacté `users.profiles`, outbox) mise de côté : aucun programme hors de l'API n'a besoin des profils ; à reprendre si un vrai besoin apparaît (ex. le generator qui tient compte des goûts de tous les utilisateurs). Écartés : un appel à l'IA par utilisateur (coût proportionnel au nombre d'utilisateurs, sans gain tant que les entrées sont les mêmes) ; un worker sélecteur qui lit `users.profiles` (surtout justifié pour apprendre : la sélection tient en SQL) |
| K11 | Source du prospectus | ✅ Le 02/01/2027 : le fetcher trouve et télécharge seul le catalogue « Les promos de la semaine » par l'API publique, non documentée, de lidl.fr (URL réglable : `LIDL_OVERVIEW_URL`). Les catalogues ne commencent plus forcément le lundi (ex. du jeudi 07/01 au mercredi 13/01), alors que `weekId` reste une semaine du lundi au dimanche : il prend celui qui couvre le plus de jours de la semaine, et transmet ses vraies dates aux promos. Lancé le jeudi, pour des promos valables dès la sortie des recettes. Aucun catalogue : erreur, rien n'est publié. Secours si l'API change : un PDF local (`FLYER_SOURCE=file` et son chemin dans `FLYER_FILE`) |
| K12 | Relancer les recettes depuis l'appli | ✅ Validé par Liam (02/01/2027) : l'API publie une demande dans `recipes.fetch.requested`, écoutée par le fetcher, et le reste de la chaîne suit ; l'API n'appelle jamais un worker. Le fetcher reste donc allumé, et son cron devient une tâche planifiée le jeudi. Semaine en cours seulement ; relancer le generator seul demanderait un autre topic : écarté pour l'instant |
| K13 | Où vit la configuration Kafka | ✅ Validé par Liam (02/01/2027) : tous les topics déclarés dans `maylee-common` (`TopicsConfig`), importés par chaque programme, pour ne rien déclarer deux fois et démarrer dans n'importe quel ordre ; dans l'API, les échanges Kafka dans `recipes/kafka/`. Le scheduler du jeudi reste dans le fetcher, horaire réglable par `FETCH_CRON` |
