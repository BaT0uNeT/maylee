# Spécifications de design — Courses

Module Courses de Maylee. Le design system commun (typographie, formes, tailles, icônes, accessibilité) est dans [../SPECS.md](../SPECS.md) ; ce fichier ne décrit que ce qui est propre à Courses. Les planches de [screens/](screens/) (référence de lecture, mêmes règles que celles des Tâches) font foi pour les valeurs exactes ; canevas d'origine « Maylee — Courses › Recettes » (lien privé : https://claude.ai/artifact/EAJo5DUDvhgrygaG4Aka6h). **Seul Courses est sombre** ; Tâches garde le thème clair. Le menu des modules est sombre partout.

## Palette sombre

Mêmes noms que le thème clair, redéfinis sur les pages Courses. Trois niveaux de surface distingués par la luminosité, sans ombre.

| Variable | Clair | Sombre | Usage · contraste |
|---|---|---|---|
| `--ion-background-color` | `#F6F4FF` | `#120E24` | Fond · texte 16,9:1 |
| `--td-surface` | `#FFFFFF` | `#1C1734` | Cartes, feuilles, barre du bas |
| `--td-surface-2` *(nouveau)* | `#F6F4FF` | `#262043` | Bouton fermer du menu |
| `--ion-text-color` | `#1B1535` | `#F4F1FF` | Texte principal |
| `--td-text-secondary` | `#5D5878` | `#B5AED6` | Légendes · 8,2:1 sur surface |
| `--td-text-on-tint` | `#4A4568` | `#D3CDEE` | Méta sur cartes teintées · ≥ 9,5:1 |
| `--td-border-soft` | `#E4DFF5` | `#363059` | Séparateurs |
| `--td-border-field` | `#8F89AD` | `#7A73A3` | Champs, cases à cocher · 3,9:1 |
| `--ion-color-primary` | `#5B3FE8` | `#9C88FF` | Boutons principaux, segment actif, cases cochées |
| `--ion-color-primary-contrast` | `#FFFFFF` | `#130E29` | Texte sur primaire · 6,6:1 |
| `--td-primary-dark` | `#4A2FC4` | `#B9ABFF` | Texte et icônes violets · 8,5:1 |
| `--td-primary-tint` | `#E9E4FF` | `#2D2558` | Boutons secondaires, bouton « Ajouté » |
| `--td-primary-tint-text` *(nouveau)* | `#4A2FC4` | `#D4CBFF` | Texte sur primaire teinté · 9,1:1 |
| `--td-hero-bg` *(nouveau)* | `#5B3FE8` | dégradé 140° `#5A3FE6` → `#3A24A8` → `#2B1B80` | Carte héro · blanc ≥ 6,4:1 |
| `--td-hero-deco` *(nouveau)* | `#7058F0` | `rgba(176,160,255,.26)` | Cercle décoratif du héro |
| `--td-on-primary-soft` | `#E4DEFF` | `#DCD5FF` | Texte secondaire du héro · 7,5:1 |
| `--ion-color-secondary` | `#FF6B4A` | `#FF7D5E` | Corail : ajout, badge « Promo », numéros d'étape · texte `#1B1535` |
| `--ion-color-tertiary` | `#FFD24A` | `#FFD24A` | Jaune : « Lidl Plus », grand chiffre du héro · texte `#1B1535` |
| `--td-tertiary-tint` *(nouveau)* | `#FFF4CC` | `#2A2216` (bord `#4A3C1E`) | Encart coupons, bandeau hors ligne |
| `--ion-color-danger` | `#B42318` | `#FF8B7B` | Vider le panier, erreur |
| `--td-danger-tint` *(nouveau)* | `#FDE3E0` | `#3A1720` | Fond des actions de suppression |
| `--td-overlay` | `rgba(27,21,53,.55)` | `rgba(6,4,14,.62)` | Voile derrière menu et feuilles |
| `--td-done-bg` / `--td-done-text` | `#ECEAF4` / `#6B6785` | `#1A1630` / `#8E88AE` | Article dans le panier · 5,2:1 |
| `--td-toast-bg` *(nouveau)* | `#1B1535` | `#F4F1FF` | Toast inversé ; lien « Voir » `#4A2FC4` en sombre |
| `--td-skeleton` / `-2` *(nouveau)* | — | `#241E42` / `#2C2652` | Squelettes de chargement |

Catégories en sombre (fond / accent / disque décoratif `--td-cat-N-deco`), toutes ≥ 8:1 :

| Cat. | Type de plat | Fond | Accent | Disque |
|---|---|---|---|---|
| 1 | Pâtes | `#2B2257` | `#CBC0FF` | `#3B2F7A` |
| 2 | Végétarien | `#123529` | `#86E4B7` | `#1B4C3B` |
| 3 | Poisson | `#122A4B` | `#96C6FF` | `#1B3D6B` |
| 4 | Au four | `#3A2414` | `#FFB47D` | `#56351D` |
| 5 | Viande | `#3B192C` | `#FFA2C6` | `#572640` |

Sur une carte teintée, les pastilles ont le fond `--ion-background-color` et le texte à l'accent.

## Écrans

- **Menu** ([Menu.dc.html](screens/Menu.dc.html)) : `ion-menu` de 304 px, coins droits 28, « Maylee. » (point corail), entrées Tâches / Courses (hauteur 56, rayon 16 ; active : fond primaire, texte `#130E29`, pastille « Actif »). Ouvert par le bouton rond 44 à gauche du titre, **jamais en glissant**.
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
