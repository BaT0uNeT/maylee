# Dossier `design/` — extraction de la maquette

Export de la maquette « Todolist v2 » (3 octobre 2026), prêt à être déposé dans le projet.
Le design system et la spécification des écrans sont dans [SPECS.md](SPECS.md). En cas de divergence, **les tokens et les écrans de ce dossier font foi pour les valeurs exactes**.

## Contenu

```
design/
├─ README.md                  ← ce fichier
├─ SPECS.md                   ← design system, écrans, correspondance Ionic, accessibilité
├─ tokens/
│  ├─ variables.scss          ← thème Ionic + variables --td-* (à fusionner dans src/theme/variables.scss)
│  ├─ design-tokens.json      ← mêmes valeurs en JSON (référence, outillage)
│  └─ category.ts             ← catégories et priorités (libellés + variables CSS)
├─ screens/                   ← sources des écrans de la maquette (référence de lecture)
│  ├─ Main.dc.html            ← Aujourd'hui (le seul écran interactif)
│  ├─ Calendrier.dc.html      ← feuille « Choisir un jour »
│  ├─ Nouvelle.dc.html        ← feuille « Nouvelle tâche » (avec répétition hebdomadaire)
│  ├─ Reutiliser.dc.html      ← feuille « Réutiliser une tâche »
│  ├─ Modifier.dc.html        ← page « Modifier la tâche » (occurrence d'une tâche répétée)
│  └─ Connexion.dc.html       ← connexion et inscription, animée (s'ouvre dans un navigateur)
└─ shopping/                  ← module Courses
   ├─ SPECS.md                ← palette sombre, écrans, Ionic, icônes
   └─ screens/                ← menu, Recettes, détail, toast, états, Liste, tokens
```

## Comment utiliser ce dossier

1. **Thème** : copier le contenu de `tokens/variables.scss` dans `src/theme/variables.scss` (remplacer le bloc `:root` de couleurs généré par le CLI). Vérifier que les variables Ionic ne sont pas définies deux fois.
2. **Police** : héberger Figtree localement (graisses 400 à 800). Piste : paquet `@fontsource/figtree` (dépendance à valider avec Liam). Ne pas charger la police depuis un CDN, pour que la PWA reste utilisable hors-ligne.
3. **Catégories et priorités** : placer `tokens/category.ts` dans `src/app/features/tasks/model/`. Les composants appliquent les couleurs via `var(--td-cat-…)`.
4. **Écrans** : les fichiers de `screens/` sont **de la référence de lecture, pas du code à copier**.

## Lire les fichiers `screens/*.dc.html`

- Ce sont des pages **statiques en HTML avec styles en ligne** (outil de maquettage). Sauf `Connexion.dc.html`, elles **ne s'affichent pas telles quelles** dans un navigateur : elles dépendent d'un script d'exécution (`support.js`) qui n'est pas fourni, et de balises propres à l'outil.
- Ce qui est **utile** : les **valeurs exactes** de chaque élément (tailles, marges, rayons, couleurs, graisses, ordre des éléments, libellés d'accessibilité), toutes lisibles dans l'attribut `style` et dans les `aria-label`.
- Balises à ignorer / à traduire :
  - `<x-dc>`, `<helmet>`, `<script type="text/x-dc">` : enveloppe de l'outil ;
  - `<sc-for>` / `<sc-if>` : boucle / condition (équivalents de `@for` / `@if` d'Angular) ;
  - `{{ … }}` : valeurs calculées par le script de la page (équivalent d'une interpolation Angular).
- **Logique de `Main.dc.html`** (utile à porter dans le `TaskStore`, à écrire proprement en Angular) : cocher une tâche, calcul de la progression (`N sur M terminée(s)`, anneau SVG avec `stroke-dasharray` / `stroke-dashoffset`), mode réorganisation (↑ ↓ qui échangent deux éléments). **Les données de la maquette sont fictives.**

## Correspondance des icônes (Ionicons, à vérifier dans la version installée)

| Usage dans la maquette | Ionicon proposé |
|---|---|
| Calendrier (bouton d'en-tête, champ Date) | `calendar-outline` |
| Horloge (horaire) | `time-outline` |
| Cloche (rappel) | `notifications-outline` |
| Boucle (tâche répétée) | `repeat-outline` (ou `repeat`) |
| Dupliquer | `copy-outline` |
| Réutiliser (historique) | `time-outline` ou `refresh-outline` |
| Recherche | `search-outline` |
| Filtre | `options-outline` |
| Fermer | `close` |
| Retour / mois précédent | `chevron-back` |
| Mois suivant | `chevron-forward` |
| Monter / descendre (réorganisation) | `chevron-up` / `chevron-down` |
| Coche | `checkmark` |
| Ajouter (FAB) | `add` |
| Profil | `person-outline` |
| Catégories (bouton d'en-tête) | `pricetags-outline` |
| Liste (onglet Aujourd'hui) | `list-outline` |
| Terminées (onglet supprimé) | `checkmark-circle-outline` *(non utilisé)* |

Les icônes de la maquette sont des tracés fins aux extrémités arrondies ; la famille « outline » d'Ionicons s'en rapproche. **Pas d'emoji.**

## Rappels de design à ne pas perdre

- Jamais de **texte blanc sur le corail** (`#FF6B4A`) : utiliser le texte sombre `#1B1535`.
- **Zones tactiles ≥ 44 px** ; **libellé accessible** sur tout bouton icône seule.
- **Priorité** : barres **et** libellé ; **catégorie** : pastille avec texte (jamais la couleur seule).
- La **barre d'onglets** affichée dans l'écran « Aujourd'hui » de la maquette **n'est pas finale** : l'onglet « Terminées » est supprimé (voir question ouverte Q1 dans [ROADMAP.md](../docs/ROADMAP.md)).
- **L'appli est en thème sombre « Encre »** (D8) : les planches des Tâches montrent encore le thème clair, elles font foi pour la mise en page, pas pour les couleurs. Couleurs : `front/src/theme/variables.scss` et [shopping/SPECS.md](shopping/SPECS.md).
- **Changer de module** : menu ouvert par un bouton à gauche du titre, dessiné avec Courses ([shopping/screens/Menu.dc.html](shopping/screens/Menu.dc.html)).
