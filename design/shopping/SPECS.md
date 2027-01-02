# Spécifications de design — Courses

Module Courses de Maylee. Le design system commun (typographie, formes, tailles, icônes, accessibilité) est dans [../SPECS.md](../SPECS.md) ; ce fichier ne décrit que ce qui est propre à Courses. Les planches de [screens/](screens/) (référence de lecture, mêmes règles que celles des Tâches) font foi pour les valeurs exactes ; canevas d'origine « Maylee — Courses › Recettes » (lien privé : https://claude.ai/artifact/EAJo5DUDvhgrygaG4Aka6h). Courses partage le thème sombre **Encre** de toute l'appli (classe `theme-dark`), menu compris.

## Palette sombre (Encre)

Mêmes noms que le thème clair. Le thème vivant est `front/src/theme/variables.scss` ; Courses n'y ajoute **aucune variable**. Aplats seuls, comme les cartes de tâches : ni disque, ni hachure, ni ombre.

| Variable | Clair | Sombre | Usage · contraste |
|---|---|---|---|
| `--ion-background-color` | `#F6F4FF` | `#101922` | Fond · texte 16,1:1 |
| `--td-surface` | `#FFFFFF` | `#1B2733` | Cartes, feuilles, barre du bas |
| `--ion-text-color` | `#1B1535` | `#F4F4F5` | Texte principal |
| `--td-text-secondary` | `#5D5878` | `#A3B2C2` | Légendes · 7,0:1 sur surface |
| `--td-text-on-tint` | `#4A4568` | `#CFD9E3` | Méta sur cartes teintées · ≥ 5,9:1 |
| `--td-border-soft` | `#E4DFF5` | `#34465A` | Séparateurs |
| `--td-border-field` | `#8F89AD` | `#71849A` | Champs, cases à cocher · 4,0:1 |
| `--ion-color-primary` | `#5B3FE8` | `#F4F4F5` | Boutons principaux, segment actif, cases cochées |
| `--ion-color-primary-contrast` | `#FFFFFF` | `#121214` | Texte sur primaire · 17:1 |
| `--td-primary-dark` | `#4A2FC4` | `#DCE5EE` | Texte et icônes d'accent · 11,9:1 |
| `--td-primary-tint` | `#E9E4FF` | `#293847` | Boutons ronds et secondaires, bouton « Ajouté », badge « Promo », squelettes |
| `--td-hero-bg` | `#5B3FE8` | `#5B3FE8` | Carte héro · blanc 6,3:1 |
| `--td-on-primary-soft` | `#E4DEFF` | `#E4DEFF` | Texte secondaire du héro · 4,9:1 |
| `--ion-color-secondary` | `#FF6B4A` | `#FF7D5E` | Corail : bouton d'ajout (texte `#1B1535`), texte du badge « Promo » |
| `--ion-color-tertiary` | `#FFD24A` | `#FFD24A` | Jaune : grand chiffre du héro |
| `--ion-color-danger` | `#B42318` | `#FF8B7B` | Corbeille d'une liste, erreur |
| `--td-overlay` | `rgba(27,21,53,.55)` | `rgba(0,0,0,.62)` | Voile derrière menu et feuilles |
| `--td-done-bg` / `--td-done-text` | `#ECEAF4` / `#6B6785` | `#15202A` / `#8C9CAF` | Article dans le panier · 5,9:1 |

Catégories en sombre (`--td-cat-N-bg` / `-fg` / `-accent`), les mêmes que les cartes de tâches :

| Cat. | Recettes et autres | Aliments (Liste) | Fond | Texte | Bouton |
|---|---|---|---|---|---|
| 1 | Pâtes | Épicerie | `#40338A` | `#D3C9FF` | `#A996FF` |
| 2 | Végétarien | Fruits et légumes | `#12573F` | `#8FF0C0` | `#3FDC97` |
| 3 | Poisson | Poissons, Surgelés | `#154C86` | `#A8D5FF` | `#58B0FF` |
| 4 | Au four | Pain et viennoiseries | `#73400F` | `#FFC894` | `#FF9F4D` |
| 5 | Viande | Viandes et charcuterie | `#7A2549` | `#FFB8D2` | `#FF7FAE` |
| 6 | Lidl Plus, coupons, hors ligne | Crèmerie et œufs | `#655008` | `#FFE08A` | — |
| 7 | — | Boissons | `#0D5358` | `#8FF0EA` | — |
| 8 | Liste ouverte dans « Mes listes » | Maison et hygiène, Autre | `#3F4C63` | `#D3DCEC` | — |

Sur une carte teintée, les pastilles ont le fond `--td-surface` et le texte à la couleur de la catégorie ; « Lidl Plus » y est en `#FFE08A`. Le détail d'une recette prend `cat-accent-N`, comme le formulaire d'une tâche.

## Écrans

- **Menu** ([Menu.dc.html](screens/Menu.dc.html)) : `ion-menu` de 304 px, coins droits 28, « Maylee. » (point corail), entrées Courses / Tâches (ordre inverse de la planche ; hauteur 56, rayon 16 ; active : fond primaire, texte `#121214`, sans la pastille « Actif » de la planche). Ouvert par le bouton rond 44 à gauche du titre, **jamais en glissant**.
- **Recettes** ([Recettes.dc.html](screens/Recettes.dc.html)) : en-tête (menu + « Courses » 30/800), segment Liste / Recettes / À cuisiner (piste surface, actif primaire, sans icône) ; ligne « Toutes les recettes » (56, fond surface, rayon 20, loupe dans un rond primaire teinté 36, « Chercher un plat ou un ingrédient » 13/600, chevron) ; semaine « 12 – 18 novembre » (du jeudi au mercredi) 26/800, « Cette semaine » dessous (13/600) et bouton corail « Semaines » (44), qui ouvre la feuille des semaines ; carte héro (grand « 5 » jaune 84/800), cartes de recette (rayon 20, fond de la catégorie, pastille du type, badge « Lidl Plus », titre 18/800, portions, temps en grand chiffre 50/800 à la couleur du type, puces promo nom + prix) ; pastille primaire « Choisie » à côté des portions si la recette est dans « À cuisiner ».
- **Toutes les recettes** ([Recherche.dc.html](screens/Recherche.dc.html)) : page avec retour (rond 44, titre 26/800), sans onglets ni promos ; champ « Plat ou ingrédient » comme celui de la Liste, croix pour l'effacer ; nombre de recettes (13/600) ; cartes compactes (rayon 20, fond de la catégorie) : titre 18/800, type, temps et portions sur une ligne, ingrédient trouvé et sa quantité en puce, semaine (12/600) et « Choisie » ; sans résultat : loupe dessinée et « Aucune recette trouvée ».
- **À cuisiner** ([Cuisiner.dc.html](screens/Cuisiner.dc.html)) : « Cette semaine » 26/800 et nombre de recettes ; cartes à la couleur du type : case ronde 26 dans 44, titre 18/800, type, temps et portions choisies, corbeille ; « Choisie la semaine dernière » (12/600) si elle est reportée ; « Cuisinées » grisées et barrées, sans corbeille ; retirer demande confirmation ; vide : casserole dessinée, phrase et « Voir les recettes ».
- **Détail** ([Detail.dc.html](screens/Detail.dc.html)) : page ; en-tête teinté compact (environ 140 px, coins bas 28) : retour, type et coupons sur une ligne, titre 20/800, puis temps, portions et promos sur une ligne (15/700, temps à l'accent) ; à droite du titre « Ingrédients », portions entre − et + (ronds primaire teinté 36, zones 44, signes corail), qui recalculent les quantités et l'en-tête ; ingrédients en liste (badges « Promo » et « Lidl Plus » teintés, prix) ; encart « Coupons Lidl Plus à activer » (cat. 6) ; étapes 17/26 numérotées « 01 » et bouton collant « Ajouter à la liste » (56, rayon 16) à la couleur du type ; en-tête condensé au défilement ; le bouton ouvre la feuille « Ajouter à quelle liste ? », avec le rappel « 8 ingrédients, pour 6 portions » (13/600).
- **Toast** ([Toast.dc.html](screens/Toast.dc.html)) : fond surface avec bord doux, rayon 18, coche blanche, « 8 ingrédients ajoutés à la liste », lien « Voir » à la couleur du type ; le bouton devient « Ajouté à la liste » (primaire teinté), désactivé tant que la recette est dans « À cuisiner ».
- **États** ([Etats.dc.html](screens/Etats.dc.html)) : squelettes ; « Recettes en préparation » + « Réessayer » ; bandeau « Hors connexion » (cat. 6) au-dessus des recettes déjà chargées ; erreur + « Réessayer ».
- **Liste** ([Liste.dc.html](screens/Liste.dc.html)) : tout reste fixe jusqu'au champ, seule la liste défile ; au-dessus du champ, nom de la liste en titre (26/800, sur deux lignes au plus, puis coupé par « … »), nombre d'articles à acheter dessous (13/600, texte secondaire) et bouton « Mes listes » à droite (44, fond corail, texte 15/800 et icône `albums` foncés comme le « + »), qui ouvre la feuille « Mes listes » (lignes comme celles des articles : coche de la liste ouverte, nom, puis crayon (bleu, cat. 3) et corbeille (danger) sans fond, zones de 44 ; noms alignés, avec ou sans coche ; pas de corbeille s'il n'y a qu'une liste ; liste ouverte en ardoise ; bouton « Nouvelle liste ») ; champ « Ajouter un article » (« Ajouter à Bricolage » dès la deuxième liste) en pastille (48, fond surface, sans contour, loupe dans un rond corail 36, curseur corail) ; bouton rond corail 60 en bas à droite, comme dans Tâches, qui place le curseur dans le champ ; dès la première lettre, les suggestions remplacent la liste (lignes de 56 sans fond, « Ajouter « pat » » en premier, sans pastille ; chaque produit a sa pastille de catégorie : rond 36, fond et icône 20 à la couleur de la catégorie ; « + » corail dans un rond primaire teinté 36, zone 44) et le bouton devient une croix (primaire teinté) ; vide : phrase + « Voir les recettes » ; articles à acheter regroupés par catégorie, dans l'ordre du magasin (celui de la légende de la planche), sans les catégories vides ; en-tête de groupe : pastille 28 (icône 16) et nom 15/800 ; lignes sur fond `--td-surface`, espacées de 6 : case ronde 26 dans 44 cerclée à la couleur de la catégorie, nom, référence Lidl dessous si le produit en a une (« Réf. 11008526 », 12/600, texte secondaire ; jamais dans les suggestions), recette d'origine 12 px, quantité à droite, corbeille en danger, dans le panier aussi ; « Dans le panier » à plat, sans catégories, grisé et barré (référence grisée, non barrée).
- **Modifier un article** ([Article.dc.html](screens/Article.dc.html)) : feuille du bas ouverte en touchant une ligne, dans le panier aussi (la case et la corbeille gardent leur rôle) ; titre : nom de l'article ; **quantité** : un seul champ (48, « Aucune » si vide) où l'on écrit un nombre et une unité libre facultative, comme dans la liste (« 1,5 kg », « 2 boîtes »), croix à droite pour l'effacer (zone 44, texte secondaire, cachée si le champ est vide), exemples dessous (12/600, texte secondaire) ; **catégorie** : pour un produit ajouté par le compte, dix pastilles de 40 dans l'ordre du magasin (icône 16 à la couleur de la catégorie, nom 13/700 ; choisie : fond, texte et contour de la catégorie) ; pour un produit courant, catégorie en lecture seule (pastille 36, « Produit courant : sa catégorie ne change pas ») ; **article par défaut** : interrupteur (40 × 24) avec son libellé (15/600) et une ligne dessous (12/600, texte secondaire) : « L'ajouter d'office aux nouvelles listes », ou sa quantité par défaut une fois enregistré (« 2 boîtes, à modifier dans Réglages », ou « Quantité à modifier dans Réglages » sans quantité) ; pris en compte par « Enregistrer » ; absent quand la feuille est ouverte depuis « Réglages » ; boutons « Enregistrer » et « Supprimer l'article » (texte danger, sans fond, sans confirmation comme la corbeille de la ligne).
- **Nouvelle liste** ([NouvelleListe.dc.html](screens/NouvelleListe.dc.html)) : feuille du bas ouverte depuis « Mes listes » ; nom (champ 48), puis interrupteur « Ajouter mes articles par défaut » (comme celui d'un article, « Ceux des Réglages de Courses » dessous), activé au départ et absent quand on modifie une liste ; bouton « Créer la liste ».
- **Réglages** ([Reglages.dc.html](screens/Reglages.dc.html)) : page ouverte par une roue dentée (rond primaire teinté 44) à droite du titre « Courses », absente des autres planches ; retour (rond 44) et titre 26/800 ; section « Articles par défaut » (18/800) et sa phrase (13/600, texte secondaire) ; même champ, mêmes suggestions et même bouton « + » que la liste ; articles regroupés par catégorie, en lignes comme celles de la liste, sans case à cocher (nom à 16 du bord) ; toucher une ligne ouvre « Modifier un article » ; tout reste fixe jusqu'au champ ; vide : panier dessiné, « Aucun article par défaut » et une phrase.
- **Relancer les recettes** ([Relancer.dc.html](screens/Relancer.dc.html)) : bouton (rond primaire teinté 44) à gauche de la roue dentée, pour un compte admin seulement ; il ouvre une confirmation (« Annuler » / « Relancer »), puis un message bref en haut dit si la demande est partie.

Dans les planches, les données (recettes, promos) sont fictives. « Tirer pour recharger » est dessiné mais réservé au branchement de l'API. Pas de notion d'utilisateur pour l'instant.

## Correspondance Ionic

| Élément | Piste Ionic / Angular |
|---|---|
| Menu des modules | `ion-menu` (`swipeGesture` désactivé) + `ion-menu-button` / `MenuController` |
| Onglets Liste / Recettes / À cuisiner | `ion-segment` + `ion-segment-view` (changement au toucher ou en glissant) |
| Chargement | `ion-skeleton-text` |
| Toast | `ToastController` (bouton « Voir ») |
| Détail | page routée ; en-tête condensé : `ion-header` + `ion-content` (`scrollEvents`) |
| Prix, quantités | pipes `currency` et `number` en `fr-FR` |

## Icônes (Ionicons outline)

| Usage | Ionicon |
|---|---|
| Ouvrir le menu | `menu-outline` |
| Tâches / Courses (menu) | `checkmark-circle-outline` / `cart-outline` |
| Onglets Liste / Recettes, jusqu'au troisième onglet (C4) | `list-outline` / `restaurant-outline` |
| Portions / temps | `people-outline` / `time-outline` |
| Promos, coupons | `pricetag-outline` / `ticket-outline` |
| Ajouter, supprimer | `add` / `trash-outline` |
| Une portion de moins / de plus | `remove` / `add` |
| Semaines | `calendar-outline` |
| Retour / ouvrir une page | `chevron-back-outline` / `chevron-forward-outline` |
| Réglages | `settings-outline` |
| Relancer les recettes (admin) | `flash-outline` |
| Rechercher, annuler | `search-outline` / `close-outline` |
| Réessayer, hors ligne, erreur | `refresh-outline` / `cloud-offline-outline` / `alert-circle-outline` |
| Toast, case cochée | `checkmark` |
| Fruits et légumes / Poissons | `nutrition-outline` / `fish-outline` |
| Crèmerie et œufs / Épicerie | `egg-outline` / `basket-outline` |
| Boissons / Surgelés | `wine-outline` / `snow-outline` |
| Maison et hygiène / Autre | `home-outline` / `ellipsis-horizontal-outline` |
| Pain et viennoiseries / Viandes et charcuterie | SVG maison (tracés dans la planche, grille 512, trait 32 comme Ionicons) |
