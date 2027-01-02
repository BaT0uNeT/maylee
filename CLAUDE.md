# Todolist — CLAUDE.md

Sources de vérité :
- [docs/README.md](docs/README.md) : présentation, contenu de l'appli, stacks, liens vers les docs.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) : vue d'ensemble (parties du projet, principes, structure du dépôt, glossaire).
- [docs/DECISIONS.md](docs/DECISIONS.md) : toutes les décisions (D projet, Q front, S Courses, K back).
- [docs/ROADMAP.md](docs/ROADMAP.md) : jalons des trois parties et questions ouvertes.
- Chaque partie a deux fichiers : `SPEC.md` (comment c'est construit) et `ETAPES.md` (où on en est, **à lire en premier**) :
  - front des tâches : [docs/front/ETAPES.md](docs/front/ETAPES.md), [docs/front/SPEC.md](docs/front/SPEC.md) (couches, modèle de données, règles métier, conventions) ;
  - **sous-appli Courses** : [docs/shopping/ETAPES.md](docs/shopping/ETAPES.md), [docs/shopping/SPEC.md](docs/shopping/SPEC.md) ;
  - **back des recettes avec Kafka** (tout travail dans `back/`) : [docs/back/ETAPES.md](docs/back/ETAPES.md), [docs/back/SPEC.md](docs/back/SPEC.md) (contrat des topics, conventions, modules).
- [design/](design/) : **la maquette à suivre** (Tâches à la racine, Courses dans [design/shopping/](design/shopping/)).

Ce fichier fixe les règles de travail ; en cas de conflit, **ce fichier prime**.

## Permissions
Droits de lecture et d'écriture sur tout le projet. Pas besoin de demander avant de lire ou modifier des fichiers.

## Docs et commentaires : court, toujours
- **Pas de docs ni de commentaires à rallonge**, sauf si Liam le demande explicitement.
- Pas de JSDoc systématique, pas de pavé d'en-tête, pas de commentaire qui paraphrase le code.
- Un commentaire n'existe que si le code n'est pas évident, et tient sur une ligne.
- Ne jamais décrire l'historique d'édition (« ajouté X », « nouveau : … », « modifié pour… ») : décrire le rôle du code.
- **Pas de référence aux docs dans le code** (commentaires, Javadoc) : ni numéro de décision, de jalon ou d'étape (D27, K10, M11, « étape 8 »), ni renvoi vers une spec. Écrire directement la raison.
- Pas de nouveau fichier `.md` (doc, guide, récap) sans demande.
- Explications pédagogiques sur Ionic : **dans le chat**, en 1–2 phrases, en faisant le parallèle avec Angular. Dans le code seulement si Liam le demande ou le juge compliqué.

## Tests
Ne pas écrire de tests.

## Git
**Aucune commande Git qui modifie le dépôt** : pas de `git add`, `commit`, `push`, `reset`, `rebase`… C'est Liam qui gère Git. Lecture seule autorisée (`status`, `diff`, `log`).

Seule exception : Liam le demande explicitement. Dans ce cas, **aucune mention de Claude** dans le commit ou la PR : ni auteur, ni `Co-Authored-By`, ni « Validated by Claude », ni « Generated with Claude Code ». L'auteur est Liam (config Git du dépôt).

## Build & exécution
- Après une série de modifications, lancer un **build rapide** pour vérifier que ça compile : `npx ng build --configuration development` (dans `front/`). Corriger les erreurs avant de rendre la main.
- Ne pas lancer de serveur (`ionic serve`, `ng serve`) ni de tests : Liam s'en charge.

## Styles : Tailwind d'abord, SCSS avec parcimonie
- **Tailwind en priorité** : classes dans les templates.
- SCSS de composant autorisé quand Tailwind devient illisible ou ne sait pas faire (sélecteurs complexes, `::part`, animations…), **sans en abuser** : quelques règles courtes, pas de duplication de ce que Tailwind fait déjà.
- Pas de `[style]` sauf valeur calculée (ex. anneau SVG).
- Utiliser les tokens du `@theme` de `src/global.css` (`bg-primary`, `text-ink`, `bg-cat-3-bg`, `rounded-card`, `text-screen`, `px-screen`…), pas de valeurs arbitraires (`bg-[#…]`, `text-[17px]`) quand un token existe.
- Token manquant : l'ajouter dans `src/theme/variables.scss` + `@theme`, plutôt qu'en dur.
- Classes dynamiques écrites en entier (pas de `'bg-cat-' + cat`), sinon Tailwind ne les détecte pas.
- Variables internes des composants Ionic : propriétés arbitraires Tailwind (`[--background:var(--color-primary)]`) ou SCSS du composant si c'est plus lisible.
- `src/global.css` reste en CSS pur (Tailwind 4 ne passe pas par Sass) : n'y ajouter que du global.

## Langue
- Identifiants (classes, variables, méthodes, fichiers) : **anglais**.
- Textes de l'interface : **français**.
- Commentaires : **français**.
- Messages de commit : **français**.

## Réutiliser et refactorer
- **Utiliser au maximum ce qui existe déjà** : avant d'écrire du code, chercher dans `core/` et dans le module un composant, un service, un utilitaire, une classe ou un token qui convient.
- S'il convient presque, l'adapter plutôt que d'en créer un second, quitte à refactorer ou à revoir la structure.
- Quand une factorisation est possible (helper, utilitaire, composant partagé…), **la proposer d'abord** et attendre l'accord avant de la faire.

## Dépendances et README
- Demander avant d'ajouter une dépendance (date-fns… est encore à valider, cf. Q10 dans docs/ROADMAP.md).
- Mettre à jour `docs/README.md` quand une technologie ou une librairie est ajoutée.
- **Tableau « Versions » de `docs/README.md`** : une ligne par version publiée, la plus récente en haut, avec ses nouveautés visibles dans l'appli, en quelques mots.
  - Le mettre à jour, sans attendre qu'on le demande, quand Liam fait faire un nouveau build, ou dès que `versionName` (`front/android/app/build.gradle`) est plus récent que la première ligne : Liam a alors publié lui-même. Vérifier ce numéro à chaque nouvelle demande.
  - Nouveautés : d'après les commits et les modifications depuis la version précédente ; version sans nouveauté visible : « Corrections ».

## Façon de travailler
- **Ne pas hésiter à poser des questions** : si une demande n'est pas claire ou qu'un choix est à faire, demander à Liam plutôt que deviner.
- Avancer **jalon par jalon** ([docs/ROADMAP.md](docs/ROADMAP.md)), et **étape par étape** à l'intérieur d'un jalon ([docs/front/ETAPES.md](docs/front/ETAPES.md)) :
  - au début d'un jalon, écrire son découpage dans ETAPES.md et le faire valider ;
  - **une seule étape à la fois**, puis s'arrêter : résumer, dire quoi vérifier, attendre le feu vert ;
  - après chaque étape : mettre à jour ETAPES.md (statut, « État actuel ») pour que les autres conversations sachent où on en est ;
  - en fin de jalon, cocher le jalon et proposer le suivant.
- **Étape ou jalon cité dans le chat** : toujours rappeler en quelques mots à quoi il correspond, ex. « étape 3 (afficher la référence dans la liste) », jamais le numéro seul.
- Demander avant de changer la structure ou de trancher une question ouverte (docs/ROADMAP.md). Une fois tranchée, la reporter dans docs/DECISIONS.md (et la retirer de ROADMAP.md). Toute nouvelle décision va dans docs/DECISIONS.md.
- Rester simple : pas de NgRx, pas de store ni de repository dans les tâches (D32), pas d'abstraction sans besoin réel.
- **Code le plus simple possible** : le minimum qui répond à l'étape, sans anticiper ni gérer de cas que personne n'a demandés. Préférer ce qu'Angular/Ionic fournit déjà (pipes `date`, `@switch` dans le template…) à du code maison ; pas de constante ni de fichier utilitaire pour une valeur utilisée une seule fois.
- Vérifier les versions installées (`package.json`, `ionic info`) et se fier à la doc de **ces** versions.

## Maquette ([design/](design/))
- Suivre la maquette. Si un point est ambigu ou absent, poser la question plutôt qu'improviser.
- Valeurs exactes : `design/tokens/` et `design/screens/*.dc.html` font foi, puis [design/SPECS.md](design/SPECS.md) ; pour Courses, `design/shopping/screens/*.dc.html` puis [design/shopping/SPECS.md](design/shopping/SPECS.md).
- `screens/*.dc.html` = référence de lecture (styles inline, `aria-label`), **pas du code à copier** ; ignorer `<x-dc>`, `<helmet>`, `<sc-for>`/`<sc-if>`.
- `design/tokens/` = export d'origine de la maquette (valeurs de référence). Le thème vivant est `front/src/theme/variables.scss` (palette de catégories générique `--td-cat-1…8`) : c'est lui qu'on modifie.
- Icônes : Ionicons outline (table dans [design/README.md](design/README.md)), pas d'emoji.

## Repères
- L'application Ionic/Angular est dans [front/](front/).
- Angular : standalone, `OnPush`, signals, `inject()`, `@if` / `@for`, formulaires réactifs typés, TypeScript strict sans `any`.
- Appels à l'API dans des services (`services/`), règles métier dans des fonctions pures (`utils/`) ; chaque écran charge ce qu'il affiche (`resource`).
- Templates sans logique : un événement appelle une méthode du composant (pas `service.x()` dans le template) ; une valeur dérivée (texte assemblé, horaire, libellé) est un `computed`.
- **Suffixes de fichiers** : `*.model.ts` (types, dans `model/`), `*.constants.ts` (dans `constants/`), `*.utils.ts` (fonctions pures, dans `utils/`), plus les suffixes Angular (`.component`, `.page`, `.service`, `.routes`…).
- **Constantes** dans un dossier `constants/`, un fichier `<sujet>.constants.ts` par sujet : `features/<module>/constants/` pour un module, `core/constants/` si transverse. Jamais dans `model/` ni dans les composants (même une constante locale).
- Dates : toujours des dates calendaires locales `YYYY-MM-DD`, jamais d'instant UTC pour une tâche.
