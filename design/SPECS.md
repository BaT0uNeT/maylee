# Spécifications de design — Todolist

Valeurs exactes : [tokens/](tokens/) et [screens/](screens/) font foi (voir [README.md](README.md)). Questions Qn : voir [ROADMAP.md](../docs/ROADMAP.md) (ouvertes) et [DECISIONS.md](../docs/DECISIONS.md) (tranchées).

## Design system (extrait de la maquette)

> Couleurs du thème **clair** d'origine. L'appli s'affiche en sombre « Encre » (D8) : voir `front/src/theme/variables.scss`.

Le design est **vif et dynamique** : fond lavande très clair, grande carte violette de progression, cartes de tâches **teintées selon la catégorie**, bouton d'ajout corail.

### Couleurs

| Rôle | Valeur | Usage |
|---|---|---|
| Fond d'écran | `#F6F4FF` | Arrière-plan général |
| Surface | `#FFFFFF` | Feuilles, champs, barre d'onglets |
| Texte principal | `#1B1535` | Titres, texte |
| Texte secondaire | `#5D5878` | Légendes, labels discrets |
| Texte tertiaire sur teinte | `#4A4568` | Méta-infos sur cartes colorées |
| Bordure douce | `#E4DFF5` | Séparateurs, boutons ronds blancs |
| Bordure de champ | `#8F89AD` | Contour des champs et boutons de choix (contraste ≥ 3:1) |
| **Primaire (violet)** | `#5B3FE8` | Carte de progression, jour sélectionné, boutons principaux, cases cochées |
| Primaire foncé | `#4A2FC4` | Texte/icônes violet sur fond clair |
| Primaire teinté | `#E9E4FF` | Fond de boutons secondaires, onglet actif |
| Violet clair (décor) | `#7058F0` | Cercle décoratif dans la carte de progression |
| **Corail** | `#FF6B4A` | Bouton d'ajout (FAB), points « jour avec tâches » |
| **Jaune** | `#FFD24A` | Avatar, anneau de progression, point du jour sélectionné |
| Danger | `#B42318` | Action de suppression |
| Interrupteur éteint | `#B8B2D3` | Fond d'un toggle désactivé |
| Tâche terminée (carte) | `#ECEAF4` | Fond d'une carte cochée |
| Tâche terminée (texte) | `#6B6785` | Titre barré |

> Les textes sur fond corail utilisent le **texte principal sombre** (`#1B1535`) et non du blanc (contraste insuffisant).

### Catégories

| Catégorie | Libellé UI | Fond teinté | Texte / accent |
|---|---|---|---|
| `education` | Éducation | `#E7E0FF` | `#4A2FC4` |
| `health` | Santé | `#CFF5E1` | `#0E6B45` |
| `work` | Travail | `#D3E8FF` | `#0F4C9A` |
| `personal` | Perso | `#FFE0C7` | `#8F3F00` |
| `family` | Famille | `#FFD9E6` | `#9C1F4F` |

- Sur une **carte de tâche** : le fond de la carte = « fond teinté » ; la pastille de catégorie = fond **blanc**, texte = « texte / accent ».
- Dans les **sélecteurs de catégorie** : non sélectionné = fond teinté + texte accent ; **sélectionné = fond accent + texte blanc**. (Pour `education`, l'accent du bouton sélectionné est `#4A2FC4`.)

### Typographie — Figtree

| Usage | Taille / interligne | Graisse |
|---|---|---|
| Titre d'écran (« Aujourd'hui ») | 30 / 36 | 800, `letter-spacing: -0.02em` |
| Titre de feuille (« Nouvelle tâche ») | 20 / 26 | 800 |
| Titre de section (« Mes tâches ») | 18 / 24 | 800 |
| Texte de la carte de progression | 20 / 26 | 800 |
| Titre de tâche | 16 / 20 | 700 |
| Texte courant / champs | 15 | 400–500 |
| Label de champ | 13 / 16 | 700 |
| Méta (horaire, pastille, légendes) | 12 / 16 | 600–700 |
| Jour de la semaine (bandeau) | 11 / 14, majuscules, `letter-spacing: .04em` | 700 |
| Numéro du jour (bandeau) | 18 / 22 | 700 (800 si sélectionné) |

### Formes, espacements, tailles

- **Marge d'écran** : 20 px latérale. Espacements courants : 8, 10, 12, 16 px.
- **Rayons** : carte de tâche **20** ; carte de progression **24** ; boutons et champs **14–16** ; pastilles et boutons ronds **999** ; feuilles du bas **28** (coins hauts) ; jour sélectionné du bandeau **20**.
- **Zones tactiles ≥ 44 px** partout (boutons ronds 44×44, cases à cocher : zone cliquable 44×44 avec case visuelle de 26 px, FAB 60×60).
- **Alertes** (`ion-alert`) : texte du bouton en vert (`--ion-color-success`) pour valider, bleu (`--td-cat-3-fg`) pour annuler, rouge (`--ion-color-danger`) pour supprimer.
- **FAB (ajout)** : 60×60, corail `#FF6B4A`, icône « + » sombre, ombre `0 10px 22px rgba(255,107,74,.42)`, en bas à droite, au-dessus de la barre d'onglets.
- **Barre d'onglets** : hauteur 84, fond blanc, bordure haute `#E4DFF5`. Onglet actif : pastille `#E9E4FF` 56×30 autour de l'icône, texte `#4A2FC4` 800. *(Voir question ouverte Q1 : le contenu final de la barre n'est pas arrêté.)*
- **Feuille du bas** : fond blanc, coins hauts 28, « poignée » 40×4 `#D3CEEA`, voile sombre `rgba(27,21,53,.55)` derrière.
- **Icônes** : tracés (stroke) arrondis, épaisseur ≈ 1,9–2,2, couleur héritée du texte. **Pas d'emoji.** Utiliser les icônes **Ionicons** (incluses avec Ionic) les plus proches : calendrier, horloge, cloche, boucle/répétition, copie, loupe, curseurs/filtre, croix, chevrons, coche, plus, utilisateur, liste.

### Priorité (indicateur à 3 barres)

Trois barres verticales croissantes. 1 barre remplie = basse, 2 = moyenne, 3 = haute. Remplie : `#1B1535` (ou `#8F8AA8` si la tâche est terminée) ; vide : `rgba(27,21,53,.18)`. Toujours accompagnée d'un libellé accessible (« Priorité haute »…). **La priorité ne repose jamais sur la couleur seule.**

---

## Spécification des écrans

Format de référence : **mobile 390 × 844**. Tous les textes visibles sont en **français**.

### 9.1 Écran « Aujourd'hui » (écran principal)

```
┌───────────────────────────────────────┐
│ Samedi 3 octobre 2026         [📅] [L]│  ← date (13/16, secondaire) ; boutons ronds 44 : calendrier (violet), profil (jaune)
│ Aujourd'hui                           │  ← titre 30/36
│                                       │
│ LUN MAR MER JEU VEN [SAM] DIM         │  ← bandeau de la semaine (7 boutons)
│  28  29  30   1   2   [3]   4         │     points sous les jours ayant des tâches
│  •       •                •           │
│                                       │
│ ╭───────────────────────────────╮     │
│ │ 1 sur 5 terminée          (20%)│     │  ← carte violette : texte + anneau de progression
│ │ Plus que 4 tâches à faire      │     │
│ ╰───────────────────────────────╯     │
│                                       │
│ Mes tâches        [🔍] [⚙] [Réorganiser]│
│ ┌───────────────────────────────────┐ │
│ │ ◯  Réviser les maths          ▂▄█ │ │  ← carte teintée (violet clair)
│ │    [Éducation] 🕘 09:35 – 10:15 🔔 │ │
│ └───────────────────────────────────┘ │
│ ┌───────────────────────────────────┐ │
│ │ ✔  Courir 2 km               ▂▄░ │ │  ← carte grisée, titre barré
│ │    [Santé]                        │ │
│ └───────────────────────────────────┘ │
│  … autres cartes …                    │
│                                 (＋)  │  ← FAB corail
├───────────────────────────────────────┤
│  [Aujourd'hui]   Terminées   Profil   │  ← barre d'onglets (contenu à confirmer, Q1)
└───────────────────────────────────────┘
```

**En-tête**
- Date longue du **jour sélectionné** (« Samedi 3 octobre 2026 »). Titre : « Aujourd'hui » si le jour sélectionné est aujourd'hui ; sinon le nom du jour (ex. « Vendredi 9 octobre ») *(à définir précisément au jalon M2)*.
- Bouton **calendrier** (rond 44, violet, icône blanche) : ouvre la feuille « Choisir un jour » (9.2).
- Bouton **profil** (rond 44, jaune, initiale de l'utilisateur) : destination non conçue pour l'instant.

**Bandeau de la semaine**
- 7 boutons (lundi → dimanche) de la **semaine contenant le jour sélectionné**. Jour sélectionné : fond violet, texte blanc, point jaune. Autres : fond transparent. Point **corail** sous un jour qui contient au moins un élément (point jaune sur le jour sélectionné).
- Toucher un jour change le **jour sélectionné**.

**Carte de progression** (fond violet `#5B3FE8`, rayon 24, hauteur 88, cercle décoratif `#7058F0` en haut à droite, débordement masqué)
- Texte principal : « **N sur M terminée(s)** » (pluriel si N > 1). Sous-texte : « Plus que **K** tâche(s) à faire » ou, si tout est fait, « Journée terminée, bravo ! ».
- **Anneau** 56×56 : piste `rgba(255,255,255,.28)`, progression jaune `#FFD24A`, épaisseur 6, extrémités arrondies, départ à 12 h, pourcentage au centre en blanc. Libellé accessible : « Progression de la journée : X % ».
- Cas limite : **aucune tâche** dans la journée → afficher un état vide à concevoir (voir Q4).

**Rangée « Mes tâches »**
- Titre à gauche. À droite : bouton rond **recherche** (🔍), bouton rond **filtre** (⚙), bouton pastille **« Réorganiser »**. *(Recherche et filtre mis de côté (M9) : les deux boutons sont retirés de l'appli pour l'instant. « Réorganiser » est remplacé par une poignée sur chaque carte (M8).)*

**Carte de tâche**
- Fond = fond teinté de la catégorie (ou `#ECEAF4` si terminée), rayon 20.
- **Case à cocher ronde** (26 px, zone 44×44) : non cochée = fond blanc + contour 2 px à la couleur d'accent de la catégorie ; cochée = fond violet + coche blanche.
- **Titre** (16/700) ; terminé = barré, `#6B6785`.
- Ligne de méta : pastille de catégorie (fond blanc) · **horaire** avec icône horloge (**uniquement s'il existe**) · icône **boucle** si la tâche est répétée.
- À droite : indicateur de **priorité** (3 barres).
- **Mode réorganisation** : bouton « Réorganiser » devient « Terminé » (fond sombre `#1B1535`). L'indicateur de priorité est remplacé par des commandes de déplacement. Dans la maquette interactive : deux boutons ronds 44 px (↑ ↓), désactivés aux extrémités. **En vrai : glisser-déposer** avec `ion-reorder-group` ; prévoir une alternative **accessible au clavier / lecteur d'écran** (par exemple les mêmes boutons ↑ ↓).
- Toucher la **carte** (hors case) ouvre l'écran de **modification** (9.5).
- Comportement de la case : cocher/décocher met à jour la carte, la carte de progression et l'anneau **immédiatement**.

**FAB** : ouvre la feuille « Nouvelle tâche » (9.3) avec la date = jour sélectionné.

### 9.2 Feuille « Choisir un jour » (calendrier)

- Titre « Choisir un jour », bouton fermer.
- **Navigation de mois** : boutons ronds précédent / suivant (44, fond `#E9E4FF`) et libellé « Octobre 2026 ».
- **Grille mensuelle**, semaine du lundi au dimanche (L M M J V S D). Cellules de 48 px de haut. Jours des mois adjacents en `#6F6A8C`.
  - **Jour sélectionné** : fond violet, texte blanc gras, point jaune s'il y a des tâches.
  - **Aujourd'hui** (non sélectionné) : contour violet 2 px, texte `#4A2FC4`.
  - **Jour avec tâches** : point corail 5 px sous le numéro.
- Légende : « Jour avec des tâches » (point corail).
- **Aperçu** du jour sélectionné : titre (« Vendredi 9 octobre ») et courtes lignes teintées (titre + horaire).
- Boutons : « **Aujourd'hui** » (contour) et « **Voir ce jour** » (violet, principal).

### 9.3 Feuille « Nouvelle tâche »

En-tête : titre « Nouvelle tâche », bouton **« Réutiliser »** (pastille `#E9E4FF`, icône d'historique) qui ouvre 9.4, bouton fermer.

Présentation revue (D25 dans [DECISIONS.md](../docs/DECISIONS.md)) : date, horaire et priorité sont des lignes d'une même carte ; le rappel se règle dans la page « Réglages » (D23, D26).

Champs, dans l'ordre :

1. **Titre** (obligatoire) — placeholder « Ex. Préparer la réunion ».
2. **Description** (facultatif) — compteur « 0 / 200 ».
3. **Date** (par défaut : jour sélectionné ; ouvre le calendrier 9.2) et **Horaire (facultatif)** : tant qu'il est vide, bouton en **pointillés** avec « Ajouter ». L'horaire est une heure de début seule (D24 dans [DECISIONS.md](../docs/DECISIONS.md)).
4. **Catégorie** — 5 pastilles sur une ligne (Éducation, Santé, Travail, Perso, Famille). Une sélection obligatoire (valeur par défaut à définir, Q5).
5. **Priorité** — 3 boutons : Haute / Moyenne / Basse (valeur par défaut : Moyenne).
6. **Répéter** — 2 boutons : **Jamais** / **Chaque semaine**. Si « Chaque semaine » est choisi, une rangée de **7 pastilles rondes** (L M M J V S D, 44 px) apparaît ; **au moins un jour** doit être sélectionné ; par défaut, le jour de la semaine de la date choisie est présélectionné.
7. *Rappel : retiré du formulaire (D23).*
8. Bouton principal **« Créer la tâche »** (violet, 52 px).

Validation : le titre est obligatoire ; la description ≤ 200 caractères ; si un horaire de fin existe, il est postérieur à l'horaire de début ; au moins un jour si répétition.

### 9.4 Feuille « Réutiliser une tâche »

- Titre « Réutiliser une tâche », fermer.
- Champ de **recherche** « Rechercher une tâche passée ».
- Section **« Récentes »** : liste de cartes teintées (titre, pastille de catégorie, horaire éventuel, mention « Chaque semaine » si répétée). Sélection **unique** (cercle à droite, coché = violet).
- **« Pour quel jour ? »** : 3 boutons — **Aujourd'hui** / **Demain** / **Autre** (ouvre le calendrier).
- Bouton **« Continuer »** : ouvre la feuille de création **pré-remplie** avec les champs de la tâche choisie (modifiable) et la date cible.

> Quand on réutilise, on **copie les valeurs** dans une nouvelle tâche. Pas de lien avec l'originale. Si la tâche d'origine est répétée, la copie est proposée **avec** sa répétition (modifiable à la création).

### 9.5 Page « Modifier la tâche » (une occurrence)

Devenue une feuille, commune avec la création (D27 dans [DECISIONS.md](../docs/DECISIONS.md)) : croix de fermeture au lieu du bouton retour.

- En-tête : bouton **retour** (rond, 44), titre « Modifier la tâche », bouton **dupliquer** (rond, 44, teinte violette) qui lance la duplication vers un autre jour.
- Si la tâche est **répétée** : **bandeau d'information** violet clair en haut : « **Tâche répétée : lun., mer. et sam.** » et « **Seule cette occurrence est modifiée.** ». **Aucun contrôle de répétition** dans cet écran.
- Champs : Titre, Description (compteur), Date, Horaire (facultatif), Catégorie (2 lignes possibles), Priorité.
- Boutons : **« Enregistrer »** (violet) et **« Supprimer cette occurrence »** (texte rouge `#B42318`, sans fond). Pour une tâche non répétée, le libellé est « Supprimer la tâche ». **Demander confirmation** avant suppression.
- Modifier l'**horaire, la date, le titre…** d'une occurrence crée/met à jour un `OccurrenceOverride` (voir [front/SPEC.md](../docs/front/SPEC.md)). Déplacer l'occurrence à une autre date est **à valider** (jalon M7).

### 9.6 Écran « Connexion et inscription »

Planche : [screens/Connexion.dc.html](screens/Connexion.dc.html), interactive, à ouvrir dans un navigateur. Un seul écran, deux onglets (D31).

- **Bandeau** neutre (`primary-tint`), couleur posée sur tout le fond de l'écran pour que la feuille glisse dessus sans bord visible : « Maylee » (34 px), la créature du logo en pixel art qui lance ses pièces, danse (« floss » puis « Take the L ») et les rattrape (`PixelDancerComponent`, planche de sprites `pixel-dancer.png`, remplace le slogan de la planche) et des cercles décoratifs (`aria-hidden`) à côté du texte : deux grands blancs très transparents, cinq petites bulles jaune, corail, vert clair, blanche et rose. 242 px de haut dans les deux onglets.
- **Feuille** (rayon 28) qui recouvre le bandeau de 42 px et remplit le reste : onglets, champs avec une icône à gauche (`person-outline`, `lock-closed-outline`, `key-outline`), bouton. Onglet actif et bouton en blanc (`primary`), icônes en `muted`. L'inscription ajoute le code d'invitation en dernier et « 8 caractères minimum » dans le champ du mot de passe.
- **Erreurs** sous le champ concerné, effacées dès qu'on modifie un champ : « Identifiant ou mot de passe incorrect » (les deux champs en rouge), « Code d'invitation incorrect », « Cet identifiant est déjà pris » ; « Serveur injoignable. Vérifie ta connexion, puis réessaie. » au-dessus du bouton.

| Moment | Animation |
|---|---|
| Arrivée | La feuille monte (0,55 s), les cercles grandissent, le titre apparaît |
| En continu | Le fond passe lentement de l'ardoise à des teintes sourdes, prune, brun puis pétrole (`primary-tint` mêlé à 40 % de `cat-5`, `cat-4`, `cat-7`, boucle de 32 s) ; les deux grands cercles flottent (boucles de 9 et 12 s), les cinq petites bulles montent sans arrêt (5 à 9 s) |
| Changement d'onglet | La pastille blanche glisse ; le code d'invitation et le bouton apparaissent en fondu, rien ne monte ni ne descend |
| Envoi | Indicateur qui tourne à la place du libellé du bouton |
| Erreur | Le champ tremble (0,32 s), le message se déplie |
| Réussite | Le bouton affiche une coche, la feuille monte et recouvre l'écran pendant que son contenu s'efface, puis l'écran du jour apparaît en fondu (0,3 s) |

Avec « réduire les animations » activé sur le téléphone, tout est immédiat, sauf l'indicateur d'envoi.

---

## Correspondance maquette → composants Ionic

> À confirmer dans la documentation de la version installée.

| Élément de la maquette | Piste Ionic / Angular |
|---|---|
| Feuilles du bas (création, calendrier, réutiliser) | `ion-modal` avec **breakpoints** (`initialBreakpoint`, `breakpoints`) et poignée ; contenu en composant standalone dédié |
| Mini calendrier mensuel | `ion-datetime` (`presentation="date"`, `firstDayOfWeek` = 1, locale `fr-FR`) avec **jours surlignés** (`highlightedDates`) pour les points « jour avec tâches ». Si la personnalisation visuelle est insuffisante, écrire un calendrier maison léger (grille CSS) |
| Choix de l'horaire | `ion-datetime` (`presentation="time"`) dans un `ion-modal`/popover |
| Boutons de choix (priorité, répétition, jours de la semaine, jour cible) | `ion-segment` pour les groupes exclusifs ; boutons-pastilles maison (avec `aria-pressed`) pour les jours de la semaine |
| Pastilles de catégorie | `ion-chip` ou boutons stylés |
| Interrupteur « Rappels » (Réglages) | `ion-toggle` |
| Liste des tâches + réorganisation | `ion-list` + `ion-reorder-group` / `ion-reorder` (vérifier l'événement de fin de réorganisation de la version installée : `ionReorderEnd` ou `ionItemReorder`) |
| Cases à cocher | `ion-checkbox` (stylée en rond) ou bouton maison avec `aria-pressed` |
| Barre d'onglets | `ion-tabs` + `ion-tab-bar` |
| FAB | `ion-fab` + `ion-fab-button` |
| Titre / en-tête | `ion-header` / `ion-toolbar` (ou en-tête maison dans `ion-content` pour coller à la maquette) |
| Anneau de progression | SVG maison (cercle + `stroke-dasharray` / `stroke-dashoffset` calculés par un `computed`) |
| Champs de saisie | `ion-input` / `ion-textarea` (avec `counter` pour « 0 / 200 »), ou champs natifs stylés |
| Icônes | **Ionicons** |

Remarque d'apprentissage : Ionic expose son thème via des **variables CSS** (`--ion-color-primary`, `--ion-background-color`, etc.) et des **parts**/variables par composant. On s'en sert pour que les écrans à venir héritent automatiquement du thème.

---

## Accessibilité et qualité

- **Contraste** : texte ≥ 4,5:1 (≥ 3:1 pour les grands textes). Les couleurs de ce document respectent cette règle ; ne pas poser de blanc sur du corail ni de gris clair sur fond coloré.
- **Zones tactiles ≥ 44 px.**
- **Éléments interactifs réels** (`<button>`, `ion-button`…), jamais un `div` cliquable. Libellé accessible (`aria-label`) sur tous les boutons **icône seule** (calendrier, profil, recherche, filtre, fermer, retour, dupliquer, FAB…).
- **Ne jamais coder une information par la couleur seule** (priorité : barres **et** libellé accessible ; catégorie : pastille avec **texte**).
- **Cases à cocher** : libellé du type « Marquer « Réviser les maths » comme terminée » (et l'inverse quand cochée).
- Boutons à état : `aria-pressed` (groupes de choix), `role="switch"` + `aria-checked` (interrupteurs).
- **Réorganisation** : alternative non-glisser (↑ ↓) accessible au clavier et aux lecteurs d'écran.
- **Hors-ligne** : l'appli doit rester **utilisable sans réseau** (ressources mises en cache par le service worker, police incluse).
- **Performance** : listes courtes ; pas d'optimisation prématurée.
- **Locale** : `fr-FR`, semaine à partir du lundi, formats de date français.
