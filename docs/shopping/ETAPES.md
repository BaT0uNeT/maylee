# Courses — étapes et avancement

**À lire en début de conversation sur Courses.** Mis à jour à chaque étape terminée. Règles de travail : [CLAUDE.md](../../CLAUDE.md). Construction du module : [SPEC.md](SPEC.md) ; décisions S : [DECISIONS.md](../DECISIONS.md) ; questions ouvertes : [ROADMAP.md](../ROADMAP.md) ; maquette : [design/shopping/](../../design/shopping/).

> **État actuel** : C1 étape 1 faite (maquette). Étapes 2 et 3 codées puis retirées : à refaire en réutilisant le code commun de la todolist. Le thème sombre est déjà en place dans toute l'appli. Prochaine étape : C1 étape 2.

Statuts : ✅ fait · 🔄 en cours · ⏭️ prochaine · ⬜ à faire.

## Périmètre

Second module de l'appli, à côté des **Tâches** : **Courses**, avec une **liste de courses** (locale) et les **recettes de la semaine** proposées par Maylee (back qui génère chaque semaine des recettes à partir des promos Lidl).

Dans ce plan : navigation entre modules, liste de courses, recettes et leurs états à partir de **données d'exemple** au format de l'API.

Hors de ce plan :
- **Branchement de l'API Maylee** : fait ensuite par un autre agent. Les écrans lisent les recettes et leur statut dans un store ; il lira l'API à la place des données d'exemple, sans toucher aux écrans. Il ajoutera aussi **tirer pour recharger** (dessiné dans la maquette). À savoir : l'APK tourne sur l'origine `https://localhost` ; ne jamais changer `androidScheme`, l'origine changerait et les tâches seraient perdues.
- **Champ `dishType` côté back** : le générateur doit le renvoyer (voir C3) ; le front l'attend déjà dans ses types et ses données d'exemple.
- Les autres évolutions (sélecteur de semaine, coupons de la semaine, profil, évolutions de la todolist) : traitées ailleurs.
- Notion d'utilisateur (reportée, absente de la maquette), comptes, liste partagée entre téléphones, activation des coupons Lidl Plus.

## Navigation

```
Menu (bouton à gauche du titre, pas d'ouverture en glissant depuis le bord)
├─ Tâches    /tasks       la todolist
└─ Courses   /shopping
   ├─ Liste       onglet par défaut
   └─ Recettes    toucher l'onglet ou glisser
      └─ Détail d'une recette (page, retour)
```

Pas de balayage pour changer de module : le balayage horizontal change déjà de jour, il sert aussi à passer de Liste à Recettes, et le glissement depuis le bord est le geste « retour » d'Android.

## Adaptations à la todolist

- **Maquette** : [design/shopping/](../../design/shopping/) fait foi (planches + [SPECS.md](../../design/shopping/SPECS.md)), séparée de celle des Tâches.
- **Thème** : sombre « Encre », commun à toute l'appli (D8), déjà en place : classe `theme-dark` sur `<html>`. Courses y ajoute ses variables (`surface-2`, `hero-deco`, `tertiary-tint`, `danger-tint`, `toast-bg`, `skeleton`, `cat-N-deco`).
- **Stockage** : une table ajoutée à la base Dexie des tâches (S3), avec une nouvelle version du schéma qui ne touche pas aux tâches existantes.
- **Prix et quantités** : pipes `currency` et `number` d'Angular en `fr-FR` (« 4,99 € », « 1,5 kg »), pas de pipe maison.
- **Pas de tests** ; la logique (saisie libre, fusion, statut) reste en fonctions pures dans `utils/` ou dans les stores.
- **Dossier** `features/shopping/`, mêmes conventions que `features/tasks`.

## Ce que tu apprends

Expliqué dans le chat à chaque étape, en parallèle avec Angular :
- C1 : `ion-menu` et `MenuController` (≈ `mat-sidenav`), navigation racine d'Ionic (`navigateRoot`), thème par variables CSS posé par une classe (≈ un thème Material), `ion-segment` + `ion-segment-view` (≈ `mat-tab-group` qui glisse).
- C2 : `ion-input`, un second store à signaux, une montée de version du schéma Dexie.
- C3 : pipes `currency` et `number` en `fr-FR`, `ion-skeleton-text`, page routée, `ToastController` (≈ `MatSnackBar`).

---

## C1 — Navigation et thème

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Reporter la maquette : planches dans `design/shopping/screens/`, palette sombre et écrans dans `design/shopping/SPECS.md`, construction dans `docs/shopping/SPEC.md` ; décisions dans DECISIONS.md (D8 révisé, D19 à D21) | Les planches s'ouvrent depuis `design/shopping/` ; la doc Maylee n'est plus nécessaire | ✅ |
| 2 | Variables propres à Courses ajoutées au thème sombre (`variables.scss` + `@theme`) ; route `/shopping` avec une page vide (en-tête, titre « Courses ») | La page reprend le fond et le titre des Tâches ; Tâches ne change pas | ⏭️ |
| 3 | Menu : `ion-menu` dans la coquille (`app.component`), « Maylee. », entrées Tâches / Courses (liste dans `core/constants`), entrée active marquée, panneau sombre partout (S8), bouton à gauche du titre dans Tâches et dans Courses, glissement désactivé | Aller à Courses et revenir ; le retour Android ferme le menu | ⬜ |
| 4 | Onglets Liste / Recettes (`ion-segment` + `ion-segment-view`), contenu factice | Toucher ou glisser change d'onglet ; le menu ne s'ouvre pas en glissant | ⬜ |

## C2 — Liste de courses

Un article : nom, quantité et unité facultatives, coché ou non, recettes d'origine (remplies en C3). La liste marche hors ligne et n'attend jamais le réseau.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Champ « Ajouter un article » + bouton corail (Entrée ou bouton), store à signaux, lignes sur surface (nom · quantité), état vide (phrase + lien « Voir les recettes ») | Ajouter « pain », « 2 kg pommes » ; liste vide conforme | ⬜ |
| 2 | Cocher (case ronde des tâches) → section « Dans le panier » (grisé, barré) ; corbeille par ligne (pas de suppression en glissant : le geste sert aux onglets) ; « Vider le panier » | Cocher, décocher, supprimer, vider | ⬜ |
| 3 | Saisie libre et fusion (fonctions pures) : « 2 kg pommes » → quantité, unité, nom ; même nom (sans accents ni majuscules) et unités compatibles → quantités additionnées (500 g + 1 kg = 1,5 kg ; pareil pour ml, cl, l) ; unités incompatibles ou article coché → nouvelle ligne | « 500 g Pommes » puis « 1 kg pommes » : une ligne « 1,5 kg » | ⬜ |
| 4 | Sauvegarde locale : table de la liste ajoutée à la base des tâches (S3, nouvelle version du schéma) ; écran mis à jour tout de suite, puis enregistrement | Recharger, fermer l'appli, mode avion : la liste reste ; les tâches existantes sont intactes | ⬜ |

## C3 — Recettes (données d'exemple)

Types miroirs de l'API, qui servent de contrat pour son branchement : `RecipesGenerated { weekId: '2026-W46', recipes, generatedAt }` (K10 : mêmes recettes pour tous), `Recipe { id, title, dishType, servings, prepMinutes, ingredients, steps, promos }`, `Ingredient { name, quantity, unit, onPromo }`, `PromoItem { name, category, price, unit, validFrom, validUntil, requiresLidlPlus }`.

`dishType` (à ajouter au back) : 5 valeurs fixes, chacune avec son libellé et sa couleur de catégorie — Pâtes (cat 1), Végétarien (2), Poisson (3), Au four (4), Viande (5). Le libellé est toujours écrit sur la carte.

| # | Étape | À vérifier | Statut |
|---|---|---|---|
| 1 | Types, exemple en constante servi par un store des recettes ; onglet Recettes : « Semaine du 9 novembre » (depuis `2026-W46`), carte héro (« 5 recettes », promos, coupons Lidl Plus), une carte par recette (pastille du type, badge Lidl Plus, titre, portions, grand chiffre du temps, puces promo nom + prix) | Cartes fidèles à la maquette | ⬜ |
| 2 | États de l'onglet : statut dans le store (chargement, prêt, en préparation, erreur, hors ligne), squelettes, « Recettes en préparation » et erreur avec « Réessayer », bandeau « Hors connexion » au-dessus des recettes déjà chargées ; statut réglé à la main pour vérifier | Chaque état conforme à la maquette | ⬜ |
| 3 | Détail d'une recette (page) : en-tête teinté compact (type, titre, temps, portions, promos), ingrédients (badge « Promo » en toutes lettres, prix, Lidl Plus), encart « Coupons Lidl Plus à activer », étapes numérotées, bouton collant « Ajouter à la liste » | Ouvrir, revenir (bouton et retour Android) ; étapes lisibles | ⬜ |
| 4 | « Ajouter à la liste » : ingrédients fusionnés (règle de C2), chaque article garde ses recettes d'origine (mention sous l'article), toast « N ingrédients ajoutés à la liste » avec « Voir » (ouvre l'onglet Liste) | Deux recettes avec un ingrédient commun : une ligne, quantités additionnées | ⬜ |
