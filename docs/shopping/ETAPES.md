# Courses — étapes et avancement

**À lire en début de conversation sur Courses.** Mis à jour à chaque étape terminée. Règles de travail : [CLAUDE.md](../../CLAUDE.md). Construction du module : [SPEC.md](SPEC.md) ; décisions S : [DECISIONS.md](../DECISIONS.md) ; questions ouvertes : [ROADMAP.md](../ROADMAP.md) ; maquette : [design/shopping/](../../design/shopping/).

> **État actuel** : C1 codé en entier : palette et alias `@core/*`, maquette, route `/shopping`, menu dans `app.component` (`menu-button` partagé), onglets Liste / Recettes (un composant par onglet dans `tabs/`, contenu factice). En-tête et onglets fixes, chaque onglet défile séparément. C2 étape 1 faite : module `shopping` de l'API (`GET` et `POST /api/shopping-items`, migration `V7`), `ShoppingItemService`, liste chargée par `list-tab` (`resource`), qui appelle l'API lui-même (champ d'ajout, lignes, état vide, erreur). C2 étape 2 faite : bouton « + » et champ en pastille corail dans `list-tab`, planche `Liste.dc.html` à jour. C2 étape 3 faite : table `product` (migration `V8`, 234 produits communs), `GET /api/products`, noms inconnus mémorisés par compte à l'ajout d'un article, article relié à son produit (`product_id`, migration `V9`). C2 étape 4 faite : `ProductService`, `searchProducts` (`utils/product-search.utils.ts`, début de mot), suggestions dans `list-tab` pendant la saisie. C2 étape 5a faite : `check-button` dans `core/`, composant `shopping-item`, cocher et décocher dans l'API. C2 étape 5b faite : corbeille par ligne, sans confirmation. C2 étape 6a faite : `parseItem` (`utils/shopping-item.utils.ts`), utilisé par `list-tab` pour chercher et ajouter. C2 étape 6b faite : fusion à l'ajout dans l'API (`ShoppingItemEntity.add`). Titre d'écran à 26 px sous 390 px de large, pour tenir à côté de trois boutons. Le thème sombre est déjà en place dans toute l'appli. C2 étape 7a faite : listes dans l'API (sous-package `list`, migration `V11`), front inchangé. C2 étape 7b faite : `ShoppingListService` (dernière liste ouverte gardée sur l'appareil), feuilles `lists` (choisir) et `list` (créer), `POST /api/shopping-lists`. C2 étape 7c faite : crayon (feuille `list`) et corbeille au bout de chaque ligne de « Mes listes », `PUT` et `DELETE /api/shopping-lists/{id}`. C2 étape 8a faite : catégorie des produits dans l'API (migration `V12`), renvoyée avec les articles et par `GET /api/shopping-products` ; planche `Liste.dc.html` à jour pour 8b et 8c. C2 étape 8b faite : `category-badge` (icône et couleur d'une catégorie, table `PRODUCT_CATEGORIES`, pain et viande dans `assets/icon/`) dans les suggestions, produits lus par `GET /api/shopping-products`. Indicateurs de chargement comme dans les tâches : liste, suggestions, ajout d'un article (`adding`), feuilles `list` et `lists` (`savedLate` recharge si la feuille est refermée avant la fin). C2 étape 8c faite : `groupByCategory` (`utils/shopping-item.utils.ts`, ordre de `PRODUCT_CATEGORIES`), lignes sur fond neutre. C2 étape 8d faite : feuille `item` (planche `Article.dc.html`), ouverte en touchant une ligne, `parseQuantity` (unité libre), bouton « Supprimer l'article », `PUT /api/shopping-items/{id}`. Retours de test : singulier et pluriel reconnus comme le même produit (`ProductService.findOrCreate`, `searchProducts`), un article sans quantité compte pour un. C2 codé en entier. C2 bis étape 1 faite : Courses est le premier module du menu et la page d'accueil ; étape 2 codée, à essayer : articles par défaut rangés dans une liste cachée par compte (`shopping_list.is_default`, migration `V13`, `GET /api/shopping-lists/default`), étape 3a codée, à essayer : composant `item-list` (champ, suggestions, articles d'une liste) sorti de `list-tab` et partagé avec la page « Réglages » (`/shopping/settings`, roue dentée de l'en-tête) ; corbeille des articles en rouge, crayon des listes en bleu ; étape 3b codée, à essayer : interrupteur « Article par défaut » dans `item-sheet`, qui lit la liste par défaut à l'ouverture et y ajoute ou en retire le produit à l'enregistrement ; étape 4 codée, à essayer : `?withDefaults=true` à la création d'une liste, interrupteur dans `list-sheet` ; étape 5 codée, à essayer : `GeneratedRecipesConsumer` publie `WeekRecipesReceived` aux premières recettes d'une semaine, `ShoppingListService` crée les listes (`week_id`, migration `V16`) ; étape 6 codée, à essayer : `ShoppingListService` (front) ouvre la liste d'une nouvelle semaine une seule fois par appareil. C2 ter codé en entier, à essayer : comptes admin dans l'API (`is_admin`, migration `V14`, `GET /api/auth/me`, routes `/api/admin/**` réservées, rôle dans `security/Roles`) ; `POST /api/admin/recipes/refresh` publie dans `recipes.fetch.requested`, lu par `FlyerFetcher` (fetcher toujours allumé, `WeeklyFetchScheduler` le jeudi à 6 h) ; bouton de l'en-tête avec confirmation (planche `Relancer.dc.html`), `RecipeService`. C2 quater fait : référence Lidl des produits dans l'API (migration `V15`), affichée sous le nom dans `shopping-item`, liste et panier seulement. Prochaine étape : C3 étape 1 (recettes), choix de la semaine à dessiner d'abord. C4 dessiné (planches `Cuisiner.dc.html` et `Recherche.dc.html`), pas commencé.

Statuts : ✅ fait · 🔄 en cours · ⏭️ prochaine · ⬜ à faire.

## Périmètre

Second module de l'appli, à côté des **Tâches** : **Courses**, avec une **liste de courses** et les **recettes de la semaine** proposées par Maylee (back qui génère chaque semaine des recettes à partir des promos Lidl).

Dans ce plan : navigation entre modules, liste de courses **dans l'API** (D36), recettes et leurs états à partir de **données d'exemple** au format de l'API.

Hors de ce plan :
- **Branchement de l'API Maylee** : fait ensuite par un autre agent. Les écrans lisent les recettes et leur statut dans un store ; il lira l'API à la place des données d'exemple, sans toucher aux écrans. Il ajoutera aussi **tirer pour recharger** (dessiné dans la maquette). À savoir : l'APK tourne sur l'origine `https://localhost` ; ne jamais changer `androidScheme`, l'origine changerait et les tâches seraient perdues.
- **Champ `dishType` côté back** : le générateur doit le renvoyer (voir C3) ; le front l'attend déjà dans ses types et ses données d'exemple.
- Les autres évolutions (coupons de la semaine, profil, évolutions de la todolist) : traitées ailleurs.
- Notion d'utilisateur (reportée, absente de la maquette), comptes, liste partagée entre téléphones, activation des coupons Lidl Plus.

## Navigation

```
Menu (bouton à gauche du titre, pas d'ouverture en glissant depuis le bord)
├─ Tâches    /tasks       la todolist
└─ Courses   /shopping    page d'accueil, en premier dans le menu
   ├─ Liste       onglet par défaut
   ├─ Recettes    toucher l'onglet ou glisser
   │  ├─ Détail d'une recette (page, retour)
   │  └─ Toutes les recettes (page, retour ; C4)
   └─ À cuisiner  recettes choisies (C4)
```

Pas de balayage pour changer de module : le balayage horizontal change déjà de jour, il sert aussi à passer de Liste à Recettes, et le glissement depuis le bord est le geste « retour » d'Android.

## Adaptations à la todolist

- **Maquette** : [design/shopping/](../../design/shopping/) fait foi (planches + [SPECS.md](../../design/shopping/SPECS.md)), séparée de celle des Tâches.
- **Thème** : sombre « Encre », commun à toute l'appli (D8), déjà en place : classe `theme-dark` sur `<html>`. Courses reprend ses couleurs, sans variable en plus.
- **Stockage** : rien sur le téléphone ; la liste est dans l'API (D20).
- **Prix et quantités** : pipes `currency` et `number` d'Angular en `fr-FR` (« 4,99 € », « 1,5 kg »), pas de pipe maison.
- **Pas de tests** ; la logique (saisie libre, fusion, statut) reste en fonctions pures dans `utils/` ou dans les stores.
- **Dossier** `features/shopping/`, mêmes conventions que `features/tasks`.

## Ce que tu apprends

Expliqué dans le chat à chaque étape, en parallèle avec Angular :
- C1 : `ion-menu` et `MenuController` (≈ `mat-sidenav`), navigation racine d'Ionic (`navigateRoot`), thème par variables CSS posé par une classe (≈ un thème Material), `ion-segment` + `ion-segment-view` (≈ `mat-tab-group` qui glisse).
- C2 : onglet actif piloté par un signal (`value` + `ionChange`).
- C3 : pipes `currency` et `number` en `fr-FR`, `ion-skeleton-text`, page routée, `ToastController` (≈ `MatSnackBar`).

---

## C1 — Navigation et thème

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 0 | Préparer `core/` : palette de catégories (`category-colors.constants.ts`, type `CategoryColor`) sortie de `features/tasks` ; alias `@core/*` à la place des imports `../../../../core/…` | Build OK ; couleurs des cartes, du formulaire et des catégories inchangées | ✅ |
| 1 | Reporter la maquette : planches dans `design/shopping/screens/`, palette sombre et écrans dans `design/shopping/SPECS.md`, construction dans `docs/shopping/SPEC.md` ; décisions dans DECISIONS.md (D8 révisé, D19 à D21) | Les planches s'ouvrent depuis `design/shopping/` ; la doc Maylee n'est plus nécessaire | ✅ |
| 2 | Route `/shopping` avec une page vide (en-tête, titre « Courses ») | La page reprend le fond et le titre des Tâches ; Tâches ne change pas | ✅ |
| 3 | Menu : `ion-menu` dans la coquille (`app.component`), « Maylee. », entrées Tâches / Courses (liste dans `core/constants`), entrée active marquée, panneau sombre partout (S8), bouton à gauche du titre dans Tâches et dans Courses (`menu-button` partagé dans `core/components`, chaque module garde son en-tête), glissement désactivé | Aller à Courses et revenir ; le retour Android ferme le menu | ✅ |
| 4 | Onglets Liste / Recettes (`ion-segment` + `ion-segment-view`), contenu factice | Toucher ou glisser change d'onglet ; le menu ne s'ouvre pas en glissant | ✅ |

## C2 — Liste de courses

Un article : nom, quantité et unité facultatives, coché ou non, recettes d'origine (remplies en C3). Les listes sont dans l'API, propres à chaque compte ; chaque étape comprend le back et le front.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Champ « Ajouter un article » + bouton corail (Entrée ou bouton), table et routes lister / ajouter, lignes (nom, quantité à droite) à la couleur de la première recette, ardoise (cat. 8) si l'article est ajouté à la main, état vide (phrase + lien « Voir les recettes ») | Ajouter « pain », « pommes 2 kg » ; liste vide conforme | ✅ |
| 2 | Bouton « + » en bas à droite (place le curseur dans le champ, devient une croix pendant la saisie), champ en pastille corail (S12) | « + » ouvre le clavier ; la croix vide le champ ; Entrée ajoute | ✅ |
| 3 | Back : table `product`, produits de départ, produits saisis mémorisés par compte, route pour les lister (S13) | Les produits de départ et ceux du compte sont renvoyés ; ceux d'un autre compte non | ✅ |
| 4 | Suggestions pendant la saisie : remplacent la liste, « Ajouter « … » » en premier, « + » par ligne (recherche : fonction pure) | « pat » propose « Pâtes » et « Patates » ; ajouter vide le champ et garde le curseur | ✅ |
| 5a | Cocher (`check-button`, case ronde partagée avec les tâches) → section « Dans le panier » (grisé, barré) ; colonne `checked` (`V10`) | Cocher, décocher, recharger | ✅ |
| 5b | Corbeille par ligne (pas de suppression en glissant : le geste sert aux onglets) | Supprimer ; les produits restent suggérés | ✅ |
| 6a | Saisie libre découpée par une fonction pure du front (`parseItem`) : « pommes 2 kg » → nom, quantité, unité (g, kg, ml, cl, l) ; la quantité s'écrit après le nom | « pommes 1,5 kg » : « pommes », et « 1,5 kg » à droite ; « pom 2 kg » cherche « pom » | ✅ |
| 6b | Fusion dans l'API (S11) : même nom (sans accents, majuscules ni pluriel) et unités compatibles → quantités additionnées (500 g + 1 kg = 1,5 kg ; pareil pour ml, cl, l) ; unités incompatibles ou article coché → nouvelle ligne ; un article sans quantité compte pour un (« pain » puis « pain 1 » : 2) | « Pommes 500 g » puis « pommes 1 kg » : une ligne « 1,5 kg » | ✅ |
| 7a | Plusieurs listes (S17), back : table `shopping_list`, articles rattachés à une liste (`V11`), une liste « Courses » par compte, route pour les énumérer ; `listId` facultatif sur les routes des articles (sans lui : première liste du compte, pour les applis pas encore à jour) | L'appli marche comme avant, avec les mêmes articles | ✅ |
| 7b | Créer et changer de liste (front et back) : nom de la liste en titre, bouton « Mes listes » et sa feuille, « Nouvelle liste » | « Bricolage » : chaque liste garde ses articles et son panier | ✅ |
| 7c | Renommer et supprimer une liste (front et back) | Supprimer enlève ses articles ; la dernière ne se supprime pas | ✅ |
| 8a | Catégories des produits (S15), back : colonne `category` sur `product`, 234 produits classés, « Autre » pour un nom inconnu, catégorie renvoyée avec les produits (`GET /api/shopping-products`) et les articles ; planche `Liste.dc.html` mise à jour avant de coder | « Pâtes » : Épicerie ; un produit inconnu : Autre | ✅ |
| 8b | Suggestions : pastille ronde avec l'icône et la couleur de la catégorie (SVG maison pour le pain et la viande, tracés dans la planche) ; le front passe à `GET /api/shopping-products` | « pat » : chaque produit a sa pastille | ✅ |
| 8c | « À acheter » regroupé par catégorie, dans l'ordre du magasin ; lignes sur fond neutre (`surface`), couleur de la catégorie sur l'icône et la case à cocher seulement (S6) ; « Dans le panier » reste à plat | Les articles d'un même rayon se suivent ; plus de ligne ardoise | ✅ |
| 8d | Modifier un article (S16), back et front : toucher sa ligne ouvre une petite feuille du bas avec la quantité et la catégorie (modifiable seulement pour un produit saisi par le compte) ; feuille à dessiner dans la maquette avant de coder | Corriger une quantité ; la catégorie choisie est gardée à l'ajout suivant ; celle d'un produit commun n'est pas modifiable | ✅ |

## C2 bis — Liste de la semaine et articles par défaut

Ne dépend pas de C3. Articles par défaut : S21 ; liste de la semaine : S22.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Courses avant Todolist dans le menu, et ouverte au lancement et après la connexion | Ouvrir l'appli : Courses ; toucher un rappel : le jour de la tâche | ✅ |
| 2 | Back : une liste d'articles par défaut par compte (`is_default`), absente des listes, ni renommable ni supprimable ; ses articles passent par les routes des articles | `GET /api/shopping-lists` ne la renvoie pas ; ajouter « lait 2 l » avec son id, puis le relire ; la renommer ou la supprimer : 404 | 🔄 |
| 3a | Front : roue dentée dans l'en-tête de Courses, page « Réglages » avec la section « Articles par défaut » (même saisie et mêmes suggestions que la liste) ; planche `Reglages.dc.html` | Ajouter « lait 2 l », changer la quantité, retirer ; l'onglet Liste marche comme avant | 🔄 |
| 3b | Front : interrupteur « Article par défaut » dans la feuille d'un article ; planche `Article.dc.html` | L'activer sur « Pommes de terre 1,5 kg » : il apparaît dans « Réglages » ; le désactiver l'en retire, sans toucher à la liste | 🔄 |
| 4 | Création à la main, back et front : interrupteur « Ajouter mes articles par défaut » dans la feuille « Nouvelle liste » ; planche `NouvelleListe.dc.html` ; sans `?withDefaults=true`, l'API crée une liste vide (applis pas encore à jour) | Avec : la liste est remplie ; sans : elle est vide | 🔄 |
| 5 | Back : recettes de la semaine reçues par Kafka → liste « Semaine du 7 janvier » pour chaque compte, avec ses articles par défaut | Relancer les recettes : une liste par compte ; recommencer : pas de doublon | 🔄 |
| 6 | Front : la nouvelle liste de la semaine s'ouvre une fois, puis l'appli rouvre la dernière utilisée | Ouvrir l'appli, changer de liste, rouvrir : la liste choisie reste | 🔄 |

## C2 ter — Mode admin

Relancer les recettes de la semaine depuis l'appli (D41, K12). En local seulement jusqu'à l'étape 11 du back : en ligne, Kafka est coupé.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Back : `is_admin` sur le compte (`V14`), `GET /api/auth/me`, routes `/api/admin/**` réservées aux admins | `me` renvoie `admin` ; `/api/admin/x` : 403 avec un compte normal, 404 avec un admin | 🔄 |
| 2 | Back : topic `recipes.fetch.requested`, `POST /api/admin/recipes/refresh` (503 si Kafka est coupé), fetcher à l'écoute et planifié le jeudi, lanceur adapté | Un appel régénère les recettes ; `KAFKA_ENABLED=false` : 503 | 🔄 |
| 3 | Planche du bouton et de sa confirmation (`Relancer.dc.html`) | Validée par Liam | 🔄 |
| 4 | Front : bouton dans l'en-tête, qui relance les recettes après confirmation | Invisible pour un compte normal ; les recettes sont régénérées | 🔄 |

## C2 quater — Références Lidl

Référence Lidl affichée sous le nom d'un article (S23). Source : `back/data/lidl-products.csv`.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Planche `Liste.dc.html` : référence sous le nom, dans le panier aussi, absente des suggestions | Validée par Liam | ✅ |
| 2 | Back : colonne `reference` sur `product` (`V15`), 257 produits Lidl ajoutés aux produits communs, référence renvoyée avec les articles seulement | « Mozzarella Milbona » ajoutée à la liste : sa référence est renvoyée ; `GET /api/shopping-products` ne la contient pas | ✅ |
| 3 | Front : référence sous le nom dans `shopping-item`, sauf dans les articles par défaut (« Réglages ») | Conforme à la planche ; rien pour un produit sans référence | ✅ |

## C3 — Recettes (données d'exemple)

Types miroirs de l'API, qui servent de contrat pour son branchement : `RecipesGenerated { weekId: '2026-W46', recipes, generatedAt }` (K10 : mêmes recettes pour tous), `Recipe { id, title, dishType, servings, prepMinutes, ingredients, steps, promos }`, `Ingredient { name, quantity, unit, onPromo }`, `PromoItem { name, category, price, unit, validFrom, validUntil, requiresLidlPlus }`.

`dishType` (à ajouter au back) : 5 valeurs fixes, chacune avec son libellé et sa couleur de catégorie — Pâtes (cat 1), Végétarien (2), Poisson (3), Au four (4), Viande (5). Le libellé est toujours écrit sur la carte.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Types, exemple en constante servi par un store des recettes ; onglet Recettes : « 12 – 18 novembre » (depuis `2026-W46`, du jeudi au mercredi) avec de quoi changer de semaine, dans la même forme que le nom de la liste (S17, à dessiner avant de coder), carte héro (« 5 recettes », promos, coupons Lidl Plus), une carte par recette (pastille du type, badge Lidl Plus, titre, portions, grand chiffre du temps, puces promo nom + prix) | Cartes fidèles à la maquette | ⬜ |
| 2 | États de l'onglet : statut dans le store (chargement, prêt, en préparation, erreur, hors ligne), squelettes, « Recettes en préparation » et erreur avec « Réessayer », bandeau « Hors connexion » au-dessus des recettes déjà chargées ; statut réglé à la main pour vérifier | Chaque état conforme à la maquette | ⬜ |
| 3 | Détail d'une recette (page) : en-tête teinté compact (type, titre, temps, portions, promos), ingrédients (badge « Promo » en toutes lettres, prix, Lidl Plus), encart « Coupons Lidl Plus à activer », étapes numérotées, bouton collant « Ajouter à la liste » ; boutons − et + des portions, quantités recalculées par une fonction pure (S20) | Ouvrir, revenir (bouton et retour Android) ; étapes lisibles ; de 4 à 6 portions, 180 g devient 270 g | ⬜ |
| 4 | « Ajouter à la liste » : choix de la liste (S17, à dessiner avant de coder), ingrédients aux portions choisies (S20), fusionnés (règle de C2), chaque article garde ses recettes d'origine (mention sous l'article), toast « N ingrédients ajoutés à la liste » avec « Voir » (ouvre l'onglet Liste) | Deux recettes avec un ingrédient commun : une ligne, quantités additionnées | ⬜ |

## C4 — Recettes choisies et recherche

Après le branchement des recettes sur l'API. Découpage à écrire au début du jalon.

- **« À cuisiner »** (S18) : troisième onglet, onglets sans icône ; recettes à cocher ou à retirer ; pastille « Choisie » sur les cartes de recette ; bouton « Ajouté à la liste » désactivé dans le détail tant que la recette est à cuisiner. Back : table des recettes choisies par compte, avec une copie de la recette et ses portions.
- **« Toutes les recettes »** (S19) : page et recherche par plat ou par ingrédient. Back : route qui renvoie les recettes de toutes les semaines.
