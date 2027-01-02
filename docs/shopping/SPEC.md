# Spec de Courses — comment c'est construit

Vue d'ensemble du module Courses. Écrans et valeurs : [design/shopping/SPECS.md](../../design/shopping/SPECS.md) ; étapes et avancement : [ETAPES.md](ETAPES.md). La todolist a sa propre spec : [front/SPEC.md](../front/SPEC.md).

> En cours : le menu est en place (`ion-menu` dans `app.component`), la page `/shopping` a ses deux onglets (ajout d'articles dans Liste, contenu factice dans Recettes), le reste est prévu et à ajuster au fil des étapes.

## En une phrase

Un second module, `/shopping` : une **liste de courses** et les **recettes de la semaine**. L'onglet Liste charge la liste depuis l'API, l'onglet Recettes lira les recettes dans un **store à signaux** ; les composants ne touchent jamais aux données.

## Les couches

```
Pages (routées)          shopping.page        en-tête, onglets Liste / Recettes / À cuisiner (C4)
                         recipe-detail.page   détail d'une recette, portions
                         all-recipes.page     toutes les recettes, recherche (C4)
   │
Onglets                  list-tab, recipes-tab : chacun charge ses données
   │
Composants               item-list : articles d'une liste (ajout, suggestions, modification), chargés par lui ; sert à list-tab et à « Réglages »
                         shopping-item, category-badge, recipe-card, recipe-hero…
   │                     affichage seul : inputs, outputs
   │
Service                  ShoppingListService  listes du compte, dernière ouverte sur l'appareil
                         ShoppingItemService  articles d'une liste, dans l'API
                         RecipeService        relance des recettes par un admin
                         ProductService       produits à suggérer, chargés une fois et filtrés sur place
Store (signals)          RecipesStore         semaine, recettes, statut
   │                     logique dans le store ou des fonctions pures (utils/)
   │
Données                  listes : API Maylee, propres à chaque compte
                         recettes : données d'exemple, puis l'API Maylee
```

| Couche | Fait | Ne fait pas |
|---|---|---|
| Page, onglet | Charge ses données, les passe aux composants | De la logique métier |
| Composant | Affiche, formate (pipes `currency`, `number`), émet | Appeler un service ou un store directement (sauf `item-list`) |
| Store | Garde l'état, l'expose en `computed` | Connaître le détail de HTTP |

## Règles propres à Courses

- **Modules** : `tasks` et `shopping` ne s'importent jamais ; le commun va dans `core/`, qui n'importe aucun module.
- **Thème** : le thème sombre commun à l'appli (classe `theme-dark` sur `<html>`) ; les composants n'utilisent que les tokens.
- **Liste** : saisie libre (« pommes 2 kg ») découpée par une fonction pure, quantités fusionnées par l'API (S11) ; ni stockage local ni store (D20, D36).
- **Recettes** : types miroirs de l'API (`RecipesGenerated`, `Recipe` avec `dishType`, `Ingredient`, `PromoItem`) ; le statut (chargement, prêt, en préparation, erreur, hors ligne) vit dans `RecipesStore`. Brancher l'API ne change que le store.
- **Branchement de l'API, à revoir avant de le faire** : l'organisation des fichiers (types, store, service d'accès à l'API) ; le contrat a changé avec K10 (`RecipesGenerated { weekId, recipes, generatedAt }`, plus de `userId` ni d'en-tête `X-User-Id`) ; le back ne renvoie pas encore `dishType` (D21).
- **Semaine** : `weekId` ISO (`2026-W46`) affiché du jeudi au mercredi, comme le catalogue Lidl : « 12 – 18 novembre » dans l'onglet Recettes, « Semaine du 12 novembre » pour le nom d'une liste. « Cette semaine » change donc le jeudi : du lundi au mercredi, c'est encore le `weekId` précédent.

## Flux : ajouter une recette à la liste

« Ajouter à la liste » sur le détail → choix de la liste → la page envoie les ingrédients, aux portions choisies (S20), à l'API, qui les fusionne avec les articles existants, chacun garde ses recettes d'origine → la page Courses fait recharger l'onglet Liste à son retour à l'écran → toast « N ingrédients ajoutés à la liste », « Voir » ouvre l'onglet Liste. En C4, la recette est aussi copiée dans « À cuisiner » avec ses portions (S18).

## Dossiers

```
front/src/app/
├─ core/                      commun aux modules, importé par `@core/…`
│  ├─ components/             menu-button (bouton du menu, posé dans l'en-tête de chaque module), check-button (case ronde), load-error (chargement impossible)
│  ├─ constants/              palette de catégories ; modules du menu (Tâches, Courses)
│  └─ model/                  CategoryColor
└─ features/shopping/
   ├─ shopping.routes.ts      /shopping, /shopping/settings, /shopping/recipes/:id
   ├─ pages/                  shopping ; settings (articles par défaut) ; recipe-detail
   ├─ tabs/                   list-tab, recipes-tab : contenu de chaque onglet
   ├─ sheets/                 lists (choisir ou supprimer une liste), list (en créer ou renommer une), item (quantité et catégorie d'un article, par défaut ou non)
   ├─ components/             item-list, shopping-item, category-badge, recipe-card, recipe-hero…
   ├─ model/                  article, produit, types de l'API
   ├─ constants/              catégories de produits, types de plat, recettes d'exemple
   ├─ services/               ShoppingListService, ShoppingItemService, ProductService, RecipeService
   ├─ state/                  RecipesStore
   └─ utils/                  recherche de produits, saisie libre, articles par catégorie, semaine
```
