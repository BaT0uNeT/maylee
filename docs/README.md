# Todolist — Ionic + Angular (PWA)

## Résumé en 30 secondes

Application mobile de **todolist individuelle**, développée en **Ionic + Angular**, livrée d'abord comme **PWA** (installable depuis un lien, sans store), avec des tâches **enregistrées dans le compte** par une API **Spring Boot** (connexion obligatoire).

Particularités du produit :

- liste de tâches **par jour**, avec un bandeau de la semaine et un **mini calendrier** pour choisir un jour précis ;
- **date et horaire facultatifs** ;
- **réorganisation** manuelle de l'ordre des tâches d'une journée ;
- **réutiliser** une tâche existante (la recréer rapidement sur un autre jour) ;
- **tâches hebdomadaires** (répétition par jours de la semaine), modifiables **occurrence par occurrence uniquement** ;
- catégories colorées, trois niveaux de priorité, rappel par notification (APK) ;
- design **vif et dynamique** (violet / corail / jaune), en thème sombre « Encre ».

L'application est conçue pour **évoluer** en **monolithe modulaire** (un front, un back). Un second module est en cours : **Courses** (liste de courses et recettes de la semaine à partir des promos Lidl), accessible par un menu. Plan : [shopping/ETAPES.md](shopping/ETAPES.md).

La maquette (5 écrans) est exportée dans [design/](../design/) ; la maquette d'origine est un canvas « Maquette Todolist » dans Claude (lien privé : https://claude.ai/artifact/64RnHpmQWpZaxr1Dxkqprb). La maquette de Courses est dans [design/shopping/](../design/shopping/).

---

## Qui et pourquoi

### Le développeur

- **Liam**, développeur full-stack. Il connaît bien **Angular** (TypeScript, formulaires réactifs, signals, Angular Material, composants standalone) et **Java / Spring Boot**.
- Il connaît **peu Ionic** : c'est une des raisons d'être du projet.

### Objectifs

1. Construire une appli utile, que Liam utilisera et partagera avec quelques personnes (usage individuel, **pas grand public**).
2. **Apprendre Ionic** (et les bonnes pratiques PWA) au fil du projet. Le projet doit être **formatif**.
3. Poser des fondations propres pour une évolution future (autres modules, back-end).

---

## Périmètre : ce qui est dedans, ce qui est dehors

### Dans le périmètre (phase 1)

- Écran **Aujourd'hui** : bandeau de semaine, carte de progression, liste des tâches du jour, cocher / décocher, mode réorganisation, bouton d'ajout.
- **Calendrier** (feuille du bas) pour choisir un jour précis.
- **Création** d'une tâche (feuille du bas) : titre, description, date, horaire facultatif, catégorie, priorité, répétition hebdomadaire.
- **Réutiliser une tâche** (feuille du bas) : choisir une tâche passée et le jour cible.
- **Modification d'une occurrence** (page) : y compris pour une tâche répétée, avec **portée « cette occurrence seulement »**.
- **Duplication** d'une tâche depuis l'écran de modification.
- **Suppression** (d'une tâche ou d'une occurrence).
- Données **dans le compte** (API, connexion obligatoire, D28), **PWA installable**.

### Hors périmètre (explicitement écarté, ne pas implémenter)

| Élément | Statut |
|---|---|
| **Onglet « Terminées »** | Écarté. Les tâches cochées restent dans la liste du jour, grisées et barrées. |
| **Choix clair / sombre** | Pas pour l'instant : l'appli est toujours sombre (D8). |
| **Modification de toute la série** d'une tâche répétée | Écarté : on modifie **une occurrence à la fois**. |
| **Répétitions quotidienne / mensuelle** | Écarté : **hebdomadaire uniquement** (le modèle peut rester extensible). |
| **Rappels sur le web (PWA)** | Phase 2 (nécessitent un serveur, voir [ARCHITECTURE.md](ARCHITECTURE.md)). |
| **Autres modules (chat…)** | Plus tard. Un projet voisin (MayMeal, Angular + NestJS) existe séparément : **ne pas le mélanger à ce dépôt**. |

---

## Stack technique

### Choix retenus

| Domaine | Choix | Remarque |
|---|---|---|
| Framework UI | **Ionic 9** | Angular 22, Capacitor 8. |
| Framework applicatif | **Angular**, **composants standalone**, **signals** | Pas de NgModules. |
| Langage | **TypeScript strict** | `strict: true`. |
| Styles | **Tailwind CSS 4** (sans preflight) + variables CSS Ionic | Valeurs dans `src/theme/variables.scss`, exposées à Tailwind dans `src/global.css` (`@theme`). |
| Police | **Figtree** (400, 500, 600, 700, 800) | `@fontsource/figtree` (sous-ensemble latin), hébergée localement pour le hors-ligne. |
| PWA | `@angular/pwa` (service worker, manifeste) | Reporté au jalon M10 bis. |
| Natif | **Capacitor 8** (Android) | APK signé, diffusé par les releases GitHub ; contenu web mis à jour sans réinstallation par `@capgo/capacitor-updater` 8 (sans le service Capgo). |
| Rappels | `@capacitor/local-notifications` 8 | Notifications locales, dans l'APK seulement. |
| Dates | Proposition : **date-fns** avec la locale `fr` (à confirmer) | Éviter de manipuler des fuseaux horaires à la main. |
| Hébergement | **Railway** (offre Hobby) : `maylee-api` et PostgreSQL, en HTTPS | Sans Kafka pour l'instant (D34). |
| Back des recettes | **Apache Kafka 4.4** (KRaft) et **Kafbat UI** dans Docker Compose ; **Spring Boot 4.2** (Java 21, Maven multi-module), Spring for Apache Kafka, **Kafka Streams**, Jackson 3 ; API : Spring Web MVC, **Spring Security**, Spring Data JPA, **PostgreSQL 18**, Flyway ; IA : **Mistral** (`mistral-small-latest`) ou **Groq** (`openai/gpt-oss-120b`), via `RestClient`, PDF : **Apache PDFBox 3** | Dans `back/`. Construction : [back/SPEC.md](back/SPEC.md). |

### Environnement

- Plateforme de dev de Liam : Windows (Node LTS installé). Application dans `front/`, créée avec `ionic start todolist blank --type=angular`, puis `npx ng add @angular/pwa`. L'appli démarre (`ionic serve`).
- Fuseau horaire des utilisateurs : **Europe/Paris**. **Langue de l'interface : français uniquement.** Semaine commençant le **lundi**.

---

## Commandes utiles

Tout lancer depuis une fenêtre (Docker, API, workers, front) et recompiler le back ou le front : `launcher/Maylee.exe`, à compiler une fois avec `launcher/build.cmd` (C# / WPF, rien à installer). Le bouton « Variables » change les valeurs de `back/.env` pour le lanceur seulement (gardées dans `launcher/settings.json`, non versionné).

```bash
cd front

# Lancer en développement
ionic serve                    # ou : npx ng serve

# Versions installées
ionic info
npx ng version

# Build de production (nécessaire pour tester le service worker)
npx ng build

# APK signé, version.json et www.zip, dans android/app/build/outputs/apk/release/
npm run apk:release
```

Publier une mise à jour de l'appli (dans `front/`, avec le [GitHub CLI](https://cli.github.com) connecté par `gh auth login`) :
- `npm run release` : seul le code Angular a changé. Maylee propose la mise à jour à l'ouverture ou au retour dans l'appli, puis l'installe et se recharge seule.
- `npm run release:apk` : la partie Android a changé (plugin Capacitor, icône, permission, `capacitor.config.ts`, `android/`). Maylee propose de télécharger l'APK.
- Numéro de version : le suivant par défaut, ou au choix avec `npm run release 2.0`.

Committer ensuite `android/app/build.gradle`, qui garde le numéro de version.

```bash
cd back

# Kafka, Kafbat UI (http://localhost:8090) et Postgres (localhost:5433, base/utilisateur/mot de passe maylee)
docker compose up -d
docker compose stop            # arrête en gardant les topics ; « down » supprime les conteneurs et leurs données

mvn -q compile                 # compile tous les modules
mvn -q install                 # à faire avant de lancer un service (sinon maylee-common est introuvable)
# back/.env (jamais commité) : ports, base, Kafka, IA, logs ; lu par les configurations VS Code, docker compose et le lanceur
```

### Mise en ligne de l'API (Railway)

- Adresse : `https://maylee-api.up.railway.app` (santé : `/actuator/health`), inscrite dans `front/src/environments/environment.prod.ts`.
- Un push sur `main` qui modifie `back/` redéploie l'API ; l'image est décrite dans `back/prod/`.
- Variables du service `maylee-api` : `RAILWAY_DOCKERFILE_PATH`, `KAFKA_ENABLED=false`, `JAVA_TOOL_OPTIONS`, `CORS_ALLOWED_ORIGINS=https://localhost` (l'APK), `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `INVITATION_CODE` (vide : inscriptions fermées).

Toutes les commandes du back (services, Kafka, Postgres, curl) : `learning/commandes.md` (notes de Liam, non versionnées).

---

## Documentation

| Fichier | Contenu |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Vue d'ensemble : les parties du projet, principes, structure du dépôt, phase 2, glossaire |
| [DECISIONS.md](DECISIONS.md) | Toutes les décisions (D projet, Q front, S Courses, K back) |
| [ROADMAP.md](ROADMAP.md) | Jalons des trois parties et questions ouvertes |
| [front/SPEC.md](front/SPEC.md), [front/ETAPES.md](front/ETAPES.md) | Front des tâches : construction (couches, modèle de données, règles métier, conventions, PWA) et avancement |
| [shopping/SPEC.md](shopping/SPEC.md), [shopping/ETAPES.md](shopping/ETAPES.md) | Module Courses : construction et avancement |
| [back/SPEC.md](back/SPEC.md), [back/ETAPES.md](back/ETAPES.md) | Back des recettes (Kafka) : contrat des topics, conventions, modules ; étapes et journal |
| [design/](../design/) | Maquette : tokens, écrans, spécifications ([SPECS.md](../design/SPECS.md) ; Courses : [shopping/SPECS.md](../design/shopping/SPECS.md)) |
| [CLAUDE.md](../CLAUDE.md) | Règles de travail pour Claude Code |
