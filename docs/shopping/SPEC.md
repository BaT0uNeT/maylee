# Spec de Courses — comment c'est construit

Vue d'ensemble du module Courses. Écrans et valeurs : [design/shopping/SPECS.md](../../design/shopping/SPECS.md) ; étapes et avancement : [ETAPES.md](ETAPES.md). La todolist a sa propre spec : [front/SPEC.md](../front/SPEC.md).

> Prévu, pas encore codé : à ajuster au fil des étapes.

## En une phrase

Un second module, `/shopping`, en thème sombre : une **liste de courses** locale et les **recettes de la semaine**. Chaque onglet lit un **store à signaux** ; les composants ne touchent jamais aux données.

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
Données                  liste : table de la base Dexie des tâches
                         recettes : données d'exemple, puis l'API Maylee
```

| Couche | Fait | Ne fait pas |
|---|---|---|
| Page | Branche les stores sur les composants | De la logique métier |
| Composant | Affiche, formate (pipes `currency`, `number`), émet | Appeler un store directement |
| Store | Garde l'état, l'expose en `computed` | Connaître le détail de Dexie ou de HTTP |

## Règles propres à Courses

- **Thème** : les variables sombres sont redéfinies par une classe posée sur les pages Courses (et sur le menu) ; les composants n'utilisent que les tokens.
- **Liste** : saisie libre (« 2 kg pommes ») et fusion des quantités en fonctions pures ; elle marche sans réseau.
- **Recettes** : types miroirs de l'API (`RecipesGenerated`, `Recipe` avec `dishType`, `Ingredient`, `PromoItem`) ; le statut (chargement, prêt, en préparation, erreur, hors ligne) vit dans `RecipesStore`. Brancher l'API ne change que le store.
- **Branchement de l'API, à revoir avant de le faire** : l'organisation des fichiers (types, store, service d'accès à l'API) ; le contrat a changé avec K10 (`RecipesGenerated { weekId, recipes, generatedAt }`, plus de `userId` ni d'en-tête `X-User-Id`) ; le back ne renvoie pas encore `dishType` (D21).
- **Semaine** : `weekId` ISO (`2026-W46`) affiché « Semaine du 9 novembre » (lundi de la semaine).

## Flux : ajouter une recette à la liste

« Ajouter à la liste » sur le détail → la page appelle `shoppingList.addRecipe(recipe)` → les ingrédients sont fusionnés avec les articles existants, chacun garde ses recettes d'origine → la liste se met à jour puis s'enregistre → toast « N ingrédients ajoutés à la liste », « Voir » ouvre l'onglet Liste.

## Dossiers

```
front/src/app/
├─ core/constants/            modules du menu (Tâches, Courses)
└─ features/shopping/
   ├─ shopping.routes.ts      /shopping, /shopping/recipes/:id
   ├─ pages/                  shopping ; recipe-detail
   ├─ components/             shopping-item, recipe-card, recipe-hero…
   ├─ model/                  article, types de l'API
   ├─ constants/              types de plat, recettes d'exemple
   ├─ state/                  ShoppingListStore, RecipesStore
   └─ utils/                  saisie libre, fusion, semaine
```
