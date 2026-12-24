# Spécifications de design — Courses

Module Courses de Maylee. Le design system commun (typographie, formes, tailles, icônes, accessibilité) est dans [../SPECS.md](../SPECS.md) ; ce fichier ne décrit que ce qui est propre à Courses. Les planches de [screens/](screens/) (référence de lecture, mêmes règles que celles des Tâches) font foi pour les valeurs exactes ; canevas d'origine « Maylee — Courses › Recettes » (lien privé : https://claude.ai/artifact/EAJo5DUDvhgrygaG4Aka6h). Courses partage le thème sombre **Encre** de toute l'appli (classe `theme-dark`), menu compris.

## Palette sombre (Encre)

Mêmes noms que le thème clair. Le thème vivant est `front/src/theme/variables.scss` ; les variables *(nouveau)* y sont ajoutées avec Courses. Trois niveaux de surface distingués par la luminosité, sans ombre.

| Variable | Clair | Sombre | Usage · contraste |
|---|---|---|---|
| `--ion-background-color` | `#F6F4FF` | `#101922` | Fond · texte 16,1:1 |
| `--td-surface` | `#FFFFFF` | `#1B2733` | Cartes, feuilles, barre du bas |
| `--td-surface-2` *(nouveau)* | `#F6F4FF` | `#293847` | Bouton fermer du menu |
| `--ion-text-color` | `#1B1535` | `#F4F4F5` | Texte principal |
| `--td-text-secondary` | `#5D5878` | `#A3B2C2` | Légendes · 7,0:1 sur surface |
| `--td-text-on-tint` | `#4A4568` | `#CFD9E3` | Méta sur cartes teintées · ≥ 5,9:1 |
| `--td-border-soft` | `#E4DFF5` | `#34465A` | Séparateurs |
| `--td-border-field` | `#8F89AD` | `#71849A` | Champs, cases à cocher · 4,0:1 |
| `--ion-color-primary` | `#5B3FE8` | `#F4F4F5` | Boutons principaux, segment actif, cases cochées |
| `--ion-color-primary-contrast` | `#FFFFFF` | `#121214` | Texte sur primaire · 17:1 |
| `--td-primary-dark` | `#4A2FC4` | `#DCE5EE` | Texte et icônes d'accent · 11,9:1 |
| `--td-primary-tint` | `#E9E4FF` | `#293847` | Boutons secondaires, bouton « Ajouté » |
| `--td-primary-tint-text` *(nouveau)* | `#4A2FC4` | `#F4F4F5` | Texte sur primaire teinté · 10,9:1 |
| `--td-hero-bg` | `#5B3FE8` | `#5B3FE8` | Carte héro · blanc 6,3:1 |
| `--td-hero-deco` *(nouveau)* | `#7058F0` | `#7058F0` | Cercle décoratif du héro |
| `--td-on-primary-soft` | `#E4DEFF` | `#E4DEFF` | Texte secondaire du héro · 4,9:1 |
| `--ion-color-secondary` | `#FF6B4A` | `#FF7D5E` | Corail : ajout, badge « Promo », numéros d'étape · texte `#1B1535` |
| `--ion-color-tertiary` | `#FFD24A` | `#FFD24A` | Jaune : « Lidl Plus », grand chiffre du héro · texte `#1B1535` |
| `--td-tertiary-tint` *(nouveau)* | `#FFF4CC` | `#2A2216` (bord `#4A3C1E`) | Encart coupons, bandeau hors ligne |
| `--ion-color-danger` | `#B42318` | `#FF8B7B` | Vider le panier, erreur |
| `--td-danger-tint` *(nouveau)* | `#FDE3E0` | `#3A1720` | Fond des actions de suppression |
| `--td-overlay` | `rgba(27,21,53,.55)` | `rgba(0,0,0,.62)` | Voile derrière menu et feuilles |
| `--td-done-bg` / `--td-done-text` | `#ECEAF4` / `#6B6785` | `#15202A` / `#8C9CAF` | Article dans le panier · 5,9:1 |
| `--td-toast-bg` *(nouveau)* | `#1B1535` | `#F4F4F5` | Toast inversé ; lien « Voir » `#154C86` en sombre |
| `--td-skeleton` / `-2` *(nouveau)* | — | `#22303D` / `#2C3C4B` | Squelettes de chargement |

Catégories en sombre (fond / accent / disque décoratif `--td-cat-N-deco`), les mêmes que les cartes de tâches, toutes ≥ 5,6:1 :

| Cat. | Type de plat | Fond | Accent | Disque |
|---|---|---|---|---|
| 1 | Pâtes | `#40338A` | `#D3C9FF` | `#5546A8` |
| 2 | Végétarien | `#12573F` | `#8FF0C0` | `#1B7556` |
| 3 | Poisson | `#154C86` | `#A8D5FF` | `#2166AB` |
| 4 | Au four | `#73400F` | `#FFC894` | `#94571C` |
| 5 | Viande | `#7A2549` | `#FFB8D2` | `#9A3763` |

Sur une carte teintée, les pastilles ont le fond `--ion-background-color` et le texte à l'accent.

## Écrans

- **Menu** ([Menu.dc.html](screens/Menu.dc.html)) : `ion-menu` de 304 px, coins droits 28, « Maylee. » (point corail), entrées Tâches / Courses (hauteur 56, rayon 16 ; active : fond primaire, texte `#121214`, pastille « Actif »). Ouvert par le bouton rond 44 à gauche du titre, **jamais en glissant**.
- **Recettes** ([Recettes.dc.html](screens/Recettes.dc.html)) : en-tête (menu + « Courses » 30/800), segment Liste / Recettes (piste surface, actif primaire), « Semaine du 9 novembre » 20/800, carte héro (grand « 5 » jaune 84/800, hachures fines, deux cercles), cartes de recette (rayon 20, fond de la catégorie, pastille du type, badge « Lidl Plus », titre 18/800, portions, temps en grand chiffre 50/800 à l'accent, disque + anneau décoratifs, puces promo nom + prix).
- **Détail** ([Detail.dc.html](screens/Detail.dc.html)) : page ; en-tête teinté compact (environ 140 px, coins bas 28) : retour, type et coupons sur une ligne, titre 20/800, puis temps, portions et promos sur une ligne (15/700, temps à l'accent) ; ingrédients en liste (badge corail « Promo », prix, « Lidl Plus ») ; encart « Coupons Lidl Plus à activer » ; étapes 17/26 numérotées « 01 » en corail ; bouton collant « Ajouter à la liste » (56, rayon 16) ; en-tête condensé au défilement.
- **Toast** ([Toast.dc.html](screens/Toast.dc.html)) : clair sur sombre, rayon 18, coche jaune, « 8 ingrédients ajoutés à la liste », lien « Voir » ; le bouton devient « Ajouté à la liste » (primaire teinté).
- **États** ([Etats.dc.html](screens/Etats.dc.html)) : squelettes ; « Recettes en préparation » + « Réessayer » ; bandeau « Hors connexion » au-dessus des recettes déjà chargées ; erreur + « Réessayer ».
- **Liste** ([Liste.dc.html](screens/Liste.dc.html)) : champ « Ajouter un article » + bouton corail 52 ; vide : phrase + « Voir les recettes » ; lignes (case ronde 26 dans 44, « nom · quantité », recette d'origine 12 px, corbeille) ; « Dans le panier » grisé et barré, « Vider le panier » (danger teinté).

Dans les planches, les données (recettes, promos) sont fictives. « Tirer pour recharger » est dessiné mais réservé au branchement de l'API. Pas de notion d'utilisateur pour l'instant.

## Correspondance Ionic

| Élément | Piste Ionic / Angular |
|---|---|
| Menu des modules | `ion-menu` (`swipeGesture` désactivé) + `ion-menu-button` / `MenuController` |
| Onglets Liste / Recettes | `ion-segment` + `ion-segment-view` (changement au toucher ou en glissant) |
| Chargement | `ion-skeleton-text` |
| Toast | `ToastController` (bouton « Voir ») |
| Détail | page routée ; en-tête condensé : `ion-header` + `ion-content` (`scrollEvents`) |
| Prix, quantités | pipes `currency` et `number` en `fr-FR` |

## Icônes (Ionicons outline)

| Usage | Ionicon |
|---|---|
| Ouvrir le menu | `menu-outline` |
| Tâches / Courses (menu) | `checkmark-circle-outline` / `cart-outline` |
| Onglets Liste / Recettes | `list-outline` / `restaurant-outline` |
| Portions / temps | `people-outline` / `time-outline` |
| Promos, coupons | `pricetag-outline` / `ticket-outline` |
| Ajouter, supprimer | `add` / `trash-outline` |
| Réessayer, hors ligne, erreur | `refresh-outline` / `cloud-offline-outline` / `alert-circle-outline` |
| Toast, case cochée | `checkmark` |
