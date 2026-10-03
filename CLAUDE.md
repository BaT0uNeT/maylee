# Todolist — CLAUDE.md

Sources de vérité :
- [README.md](README.md) : présentation, périmètre, stack, commandes.
- [ARCHITECTURE.md](ARCHITECTURE.md) : décisions, architecture, modèle de données, règles métier, conventions.
- [TODO.md](TODO.md) : jalons et questions ouvertes.
- [design/](design/) : **la maquette à suivre**.

Ce fichier fixe les règles de travail ; en cas de conflit, **ce fichier prime**.

## Permissions
Droits de lecture et d'écriture sur tout le projet. Pas besoin de demander avant de lire ou modifier des fichiers.

## Docs et commentaires : court, toujours
- **Pas de docs ni de commentaires à rallonge**, sauf si Liam le demande explicitement.
- Pas de JSDoc systématique, pas de pavé d'en-tête, pas de commentaire qui paraphrase le code.
- Un commentaire n'existe que si le code n'est pas évident, et tient sur une ligne.
- Ne jamais décrire l'historique d'édition (« ajouté X », « nouveau : … », « modifié pour… ») : décrire le rôle du code.
- Pas de nouveau fichier `.md` (doc, guide, récap) sans demande.
- Explications pédagogiques sur Ionic : **dans le chat**, en 1–2 phrases, en faisant le parallèle avec Angular. Dans le code seulement si Liam le demande ou le juge compliqué.

## Tests
Ne pas écrire de tests.

## Build & exécution
Ne pas lancer de build, de serveur ni de tests (`ng build`, `ionic serve`, `ng test`…) après une modification. Liam s'en charge.

## Langue
- Identifiants (classes, variables, méthodes, fichiers) : **anglais**.
- Textes de l'interface : **français**.
- Commentaires : **français**.
- Messages de commit : **français**.

## Refacto
Quand une factorisation est possible (helper, utilitaire, composant partagé…), **la proposer d'abord** et attendre l'accord avant de la faire.

## Dépendances et README
- Demander avant d'ajouter une dépendance (Dexie, date-fns… sont encore à valider, cf. Q10 dans TODO.md).
- Mettre à jour le README quand une technologie ou une librairie est ajoutée.

## Façon de travailler
- Avancer **jalon par jalon** ([TODO.md](TODO.md)), cocher le jalon, résumer et proposer le suivant.
- Demander avant de changer la structure ou de trancher une question ouverte (TODO.md). Une fois tranchée, la reporter dans TODO.md.
- Rester simple : pas de NgRx, pas d'abstraction sans besoin réel (seule couture voulue : `TaskRepository`).
- Vérifier les versions installées (`package.json`, `ionic info`) et se fier à la doc de **ces** versions.

## Maquette ([design/](design/))
- Suivre la maquette. Si un point est ambigu ou absent, poser la question plutôt qu'improviser.
- Valeurs exactes : `design/tokens/` et `design/screens/*.dc.html` font foi, puis [design/SPECS.md](design/SPECS.md).
- `screens/*.dc.html` = référence de lecture (styles inline, `aria-label`), **pas du code à copier** ; ignorer `<x-dc>`, `<helmet>`, `<sc-for>`/`<sc-if>`.
- Thème : partir de `design/tokens/variables.scss` ; catégories/priorités : `design/tokens/category.ts`.
- Icônes : Ionicons outline (table dans [design/README.md](design/README.md)), pas d'emoji.

## Repères
- L'application Ionic/Angular est dans [front/](front/).
- Angular : standalone, `OnPush`, signals, `inject()`, `@if` / `@for`, formulaires réactifs typés, TypeScript strict sans `any`.
- Couleurs uniquement via variables CSS (`src/theme/variables.scss`), jamais en dur dans les composants.
- Logique métier hors des composants (store ou fonctions pures).
- Dates : toujours des dates calendaires locales `YYYY-MM-DD`, jamais d'instant UTC pour une tâche.
