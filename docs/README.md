# Maylee

Application mobile personnelle, en français, qui réunit une **todolist** et les **courses de la semaine**. Diffusée en APK Android, sans store ; version iPhone en cours. Un compte est nécessaire : les données sont en ligne et communes à tous ses appareils.

## Ce que contient l'appli

| Module | Contenu | État |
|---|---|---|
| **Tâches** | Liste par jour avec bandeau de la semaine, calendrier et progression ; horaire facultatif, priorités, catégories colorées personnalisables, ordre manuel, rappels par notification | En service |
| **Courses** | Liste de courses ; recettes de la semaine créées par une IA à partir des promos Lidl | Liste en cours ; recettes générées par le back, pas encore affichées |
| **Compte** | Inscription avec un code d'invitation, connexion | En service |

L'appli propose elle-même ses mises à jour, le plus souvent sans réinstallation. Prévu ensuite : tâches hebdomadaires, réutilisation d'une tâche, PWA ([ROADMAP.md](ROADMAP.md)).

## Versions

| Version | Date | Fonctionnalités |
|---|---|---|
| **1.6.3** | 02/01/2027 | Connexion, todolist, courses (listes uniquement) |

## Stacks

| Partie | Technologies |
|---|---|
| **Front** (`front/`) | Ionic 9, Angular 22 (standalone, signals), TypeScript 6 strict, Tailwind CSS 4, police Figtree |
| **Mobile** (`front/android/`, `front/ios/`) | Capacitor 8, `@capacitor/local-notifications` (rappels), `@capgo/capacitor-updater` (mises à jour, sans le service Capgo) ; sur iPhone, appli web installable (`@angular/service-worker`) |
| **API** (`back/maylee-api/`) | Java 21, Spring Boot 4.2 (Web MVC, Security, Data JPA), PostgreSQL 18, Flyway |
| **Recettes** (`back/worker-*/`) | Workers Spring Boot reliés par Apache Kafka 4.4, Kafka Streams, PDFBox 3 ; IA : Mistral ou Groq |
| **Hébergement** | Railway (API et PostgreSQL, sans Kafka) ; versions de l'appli dans les releases GitHub |
| **Outils** | GitHub Actions (IPA iPhone), Maven, Docker Compose, Kafbat UI, lanceur Windows en C# / WPF (`launcher/`) |

## Documentation

| Sujet | Fichiers |
|---|---|
| Vue d'ensemble, structure du dépôt, glossaire | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Décisions et leurs raisons | [DECISIONS.md](DECISIONS.md) |
| Jalons et questions ouvertes | [ROADMAP.md](ROADMAP.md) |
| Tâches : construction, publication de l'appli, avancement | [front/SPEC.md](front/SPEC.md), [front/ETAPES.md](front/ETAPES.md) |
| Courses : construction, avancement | [shopping/SPEC.md](shopping/SPEC.md), [shopping/ETAPES.md](shopping/ETAPES.md) |
| Back : API, Kafka, mise en ligne, avancement | [back/SPEC.md](back/SPEC.md), [back/ETAPES.md](back/ETAPES.md) |
| Maquette | [Tâches](../design/SPECS.md), [Courses](../design/shopping/SPECS.md) |
| Règles de travail pour Claude Code | [CLAUDE.md](../CLAUDE.md) |
