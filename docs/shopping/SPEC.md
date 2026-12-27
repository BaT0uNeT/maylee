# Spec de Courses — comment c'est construit

Vue d'ensemble du module Courses. Écrans et valeurs : [design/shopping/SPECS.md](../../design/shopping/SPECS.md) ; étapes et avancement : [ETAPES.md](ETAPES.md). La todolist a sa propre spec : [front/SPEC.md](../front/SPEC.md).

> En cours : le menu est en place (`ion-menu` dans `app.component`), la page `/shopping` est vide, le reste est prévu et à ajuster au fil des étapes.

## En une phrase

Un second module, `/shopping` : une **liste de courses** et les **recettes de la semaine**. Chaque onglet lit un **store à signaux** ; les composants ne touchent jamais aux données.

## Les couches

```
Pages (routées)          shopping.page        onglets Liste / Recettes
                         recipe-detail.page   détail d'une recette
   │
Composants               shopping-item, recipe-card, recipe-hero…
   │                     affichage seul : inputs, outputs
   │
Stores (signals)         ShoppingListStore    articles, à acheter / dans le panier
                         RecipesStore         semaine, recettes, statut
   │                     logique dans les stores ou des fonctions pures (utils/)
   │
Données                  liste : en mémoire, puis l'API Maylee (D20)
                         recettes : données d'exemple, puis l'API Maylee
```

| Couche | Fait | Ne fait pas |
|---|---|---|
| Page | Branche les stores sur les composants | De la logique métier |
| Composant | Affiche, formate (pipes `currency`, `number`), émet | Appeler un store directement |
| Store | Garde l'état, l'expose en `computed` | Connaître le détail de HTTP |

## Règles propres à Courses

- **Modules** : `tasks` et `shopping` ne s'importent jamais ; le commun va dans `core/`, qui n'importe aucun module.
- **Thème** : le thème sombre commun à l'appli (classe `theme-dark` sur `<html>`) ; les composants n'utilisent que les tokens.
- **Liste** : saisie libre (« 2 kg pommes ») et fusion des quantités en fonctions pures ; pas de stockage local (D20).
- **Recettes** : types miroirs de l'API (`RecipesGenerated`, `Recipe` avec `dishType`, `Ingredient`, `PromoItem`) ; le statut (chargement, prêt, en préparation, erreur, hors ligne) vit dans `RecipesStore`. Brancher l'API ne change que le store, comme pour la liste.
- **Branchement de l'API, à revoir avant de le faire** : l'organisation des fichiers (types, store, service d'accès à l'API) ; le contrat a changé avec K10 (`RecipesGenerated { weekId, recipes, generatedAt }`, plus de `userId` ni d'en-tête `X-User-Id`) ; le back ne renvoie pas encore `dishType` (D21).
- **Semaine** : `weekId` ISO (`2026-W46`) affiché « Semaine du 9 novembre » (lundi de la semaine).

## Flux : ajouter une recette à la liste

« Ajouter à la liste » sur le détail → la page appelle `shoppingList.addRecipe(recipe)` → les ingrédients sont fusionnés avec les articles existants, chacun garde ses recettes d'origine → la liste se met à jour (et s'enregistre dans l'API une fois branchée) → toast « N ingrédients ajoutés à la liste », « Voir » ouvre l'onglet Liste.

## Dossiers

```
front/src/app/
├─ core/                      commun aux modules, importé par `@core/…`
│  ├─ components/             menu-button (bouton du menu, posé dans l'en-tête de chaque module)
│  ├─ constants/              palette de catégories ; modules du menu (Tâches, Courses)
│  └─ model/                  CategoryColor
└─ features/shopping/
   ├─ shopping.routes.ts      /shopping, /shopping/recipes/:id
   ├─ pages/                  shopping ; recipe-detail
   ├─ components/             shopping-item, recipe-card, recipe-hero…
   ├─ model/                  article, types de l'API
   ├─ constants/              types de plat, recettes d'exemple
   ├─ state/                  ShoppingListStore, RecipesStore
   └─ utils/                  saisie libre, fusion, semaine
```
