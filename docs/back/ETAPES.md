# Étapes du back (Kafka) — état d'avancement

**À lire en début de conversation sur le back.** Mis à jour à chaque étape terminée.

> **État actuel** : étape 1 terminée le 03/12/2026 (partitions et réplicas des topics dans `maylee-kafka.yml` : `maylee.kafka.topic-partitions` / `topic-replicas`). Non observés : broker arrêté et Casse sans `.get()`. Étape 2 terminée le 04/12/2026 (`worker-extractor`, config consumer dans `maylee-kafka.yml`, `PromoExtractor`). Étape 3 terminée le 04/12/2026 (`maylee-llm`, `PromoNormalizer`, `ExtractorConfig`, `PromoExtractor` (ex-`PromoExtractor`) complet ; pause de la 3.3 retirée). Étape 4 terminée le 04/12/2026 : 4.1 faite (records `RecipeRequest`, `RecipesSuggested`, `Recipe`, `Ingredient`, `Topics.REQUESTS` / `SUGGESTED`). 4.2 faite (`worker-recipe-generator`, `GeneratorProperties`, `GeneratorConfig`, `RecipePlanner`). 4.3 faite (`RecipeDraft`, `LlmClient.suggestRecipes`, `RecipeAssembler`). 4.4 faite (`RecipeGenerator`, topic `recipes.suggested`, `maylee.generator.concurrency` dans le YAML seulement). Étape 5 terminée le 05/12/2026 : Postgres `maylee-postgres` (port **5433**), `maylee-api` (module `recipes` : `V1__recipe_suggestion.sql` avec `recipes` en `jsonb`, `RecipeSuggestion`, `RecipeSuggestionRepository.upsert` natif `on conflict … where generated_at <`, `RecipeSuggestionsConsumer`, `RecipeSuggestionService`, `RecipesController`, ProblemDetail ; `WebConfig` pour le CORS). Décision K8 ouverte (tables enrichies). Étape 6 terminée le 05/12/2026 : 6.1 faite (`NonRetryableException` dans `dev.maylee.common.kafka` ; `FakeLlmClient(failureRate)` lève une `IllegalStateException` au hasard, réglée par `FAKE_LLM_FAILURE_RATE` dans `ExtractorConfig` et `GeneratorConfig` ; `PromoExtractor` : prospectus vide → `NonRetryableException`). 6.2 faite : `KafkaErrorConfig` dans `maylee-common` (`@Import` dans extractor, generator, API) : `DefaultErrorHandler` + `DeadLetterPublishingRecoverer` (templates JSON et octets, partition d'origine), backoff 1/2/4/8 s, `NonRetryableException` non retentée, topics DLT via `Topics.CONSUMED` / `Topics.dlt()`. 6.3 faite (poison en DLT sans retry, en octets d'origine). Casse faite (insertion simple : 5 essais puis DLT), upsert remis. Synthèse faite. Étape 7 terminée le 05/12/2026 : 7.1 faite (table reconstruite, `W46` plus récent qu'avant : les doublons de la Casse, abandonnés en DLT, sont repris au rejeu) ; 7.2 sautée (vue en théorie). **Étape 8 en cours** : code des 8.1 à 8.4 écrit, vérifications de Liam à faire. 8.1 : `FakeLlmClient(failureRate, delay)`. 8.2 : `max-poll-records: 1` et `max.poll.interval.ms: 900000` dans `maylee-llm.yml` (donc pour les workers qui appellent l'IA, pas l'API) ; Casse à faire en baissant à 10000. 8.3 : `maylee-llm` rangé en packages : racine (`LlmClient`, brouillons, `LlmConfig` importée par `@Import` dans extractor et generator, `LlmProperties` sur `maylee.llm.*`, lus dans `maylee-llm.yml` importé par `spring.config.import` : `LLM_PROVIDER`, `FAKE_LLM_FAILURE_RATE`, `FAKE_LLM_DELAY`, `MISTRAL_BASE_URL`, `MISTRAL_API_KEY`, `MISTRAL_MODEL`, `LLM_TIMEOUT`), `fake/` (`FakeLlmClient`), `mistral/` (`MistralLlmClient` avec `RestClient` et `response_format: json_object`, `MistralPrompts`, `MistralChat` pour le format de l'API, `MistralAnswers` pour les brouillons tolérants), `FileFlyerSource` (PDFBox 3.0.8, `FLYER_FILE`), `back/.env` (lu par les configurations VS Code). 8.4 : dans `MistralLlmClient`, 4xx sauf 408/429 → `NonRetryableException`, le reste retenté. 8.5 (claim check) non faite. K6 à confirmer. Schéma des classes : `learning/back-classes.md`.

Statuts : ✅ fait · 🔄 en cours · ⏭️ prochaine · ⬜ à faire.
But : **apprendre Kafka** en construisant le back des recettes du module Courses. Une notion par étape, toujours observable (Kafbat UI ou logs). Une étape est finie quand sa vérification donne le résultat attendu et que tu sais répondre à ses questions « À expliquer ».

## Ce qu'on construit

Les recettes de la semaine du module Courses (côté front : [shopping/TODO.md](../shopping/TODO.md)). Chaque lundi, le fetcher publie le prospectus Lidl ; l'extractor en tire les promos ; le planner fait une demande par utilisateur ; le generator écrit les recettes avec l'IA ; l'API les range dans Postgres et les sert au front. Si l'IA tombe en panne, le travail attend dans les topics et l'API sert les recettes déjà calculées. Le front ne parle qu'à l'API, jamais à Kafka.

```
back/                            Maven multi-module (maylee-parent)
├─ docker-compose.yml            kafka, Kafbat UI, postgres (étape 5)
├─ maylee-common/                événements (records), noms des topics, config Kafka commune
├─ maylee-llm/                   IA factice (étape 3), vraie IA (étape 8)
├─ worker-fetcher/               tâche du lundi → recipes.promos.raw
├─ worker-extractor/             promo-extractor : raw → recipes.promos.items
├─ worker-recipe-generator/      recipe-planner : items → recipes.requests
│                                recipe-generator : requests → recipes.suggested
├─ maylee-api/                   maylee-api : recipes.suggested → Postgres → REST
└─ worker-price-history/         Kafka Streams (étape 10)
```

## Contrat : topics et événements

Les programmes ne se connaissent pas : ils partagent seulement ces topics et ces formats. Tout changement passe d'abord par ce tableau.

Dans `maylee-common` (`dev.maylee.common`) : `kafka/Topics`, `week/WeekIds`, `events/promo/` (prospectus et promos), `events/recipe/` (demandes et recettes). Les workers et `maylee-llm` restent à plat (classes package-private) tant qu'ils ont moins de ~6 classes.

| Topic | Clé | Valeur | Écrit par | Lu par (groupe) |
|---|---|---|---|---|
| `recipes.promos.raw` | `weekId` | `FlyerFetched` | worker-fetcher | worker-extractor (`promo-extractor`) |
| `recipes.promos.items` | `weekId` | `PromosExtracted` | worker-extractor | planner (`recipe-planner`) |
| `recipes.requests` | `userId` | `RecipeRequest` | planner | generator (`recipe-generator`) |
| `recipes.suggested` | `userId` | `RecipesSuggested` | generator | maylee-api (`maylee-api`) |
| `<topic>.DLT` | clé d'origine | message en échec + en-têtes `kafka_dlt-*` | gestionnaire d'erreurs | toi, dans Kafbat UI |
| `users.profiles` (étape 9) | `userId` | `UserProfile` (valeur nulle = suppression) | maylee-api (outbox) | generator |
| `recipes.prices.history` (étape 10) | produit | `PriceStats` | worker-price-history | — |

```
FlyerFetched(weekId, store, source, content, fetchedAt)
PromosExtracted(weekId, store, items: List<PromoItem>, extractedAt)
  PromoItem(name, category, price, unit, validFrom, validUntil, requiresLidlPlus)
RecipeRequest(weekId, userId, servings, recipeCount, promos: List<PromoItem>, requestedAt)
RecipesSuggested(weekId, userId, recipes: List<Recipe>, generatedAt)
  Recipe(id, title, servings, prepMinutes, ingredients: List<Ingredient>, steps, promos)
  Ingredient(name, quantity, unit, onPromo)
```

Conventions :
- **Topics** : `<module>.<entité>[.<étape>]`, DLT `<topic>.DLT` ; 3 partitions, 1 réplica ; rétention 7 jours, 1 an pour `recipes.promos.items` (historique des prix). Déclarés par le code, jamais créés automatiquement.
- **Classes des listeners** : nommées d'après leur rôle, comme leur groupe (`PromoExtractor` / `promo-extractor`), pas d'après le mécanisme ; méthodes `on<Message>`.
- **Groupes** : un par rôle, nommé d'après lui. Deux rôles ne partagent jamais un groupe ; deux instances d'un même rôle le partagent toujours.
- **Clés** : toujours une clé texte (`weekId` ou `userId`) ; elle décide de l'ordre et du parallélisme.
- **Événements** : records immuables de `maylee-common`, nommés au passé (sauf `RecipeRequest`, une demande de travail), en JSON **sans en-tête de type Java**, instants UTC en ISO-8601, semaines `2026-W46` calculées en Europe/Paris, moins de 1 Mo.
- **Évolution** : on ajoute des champs (les consumers ignorent les inconnus) ; jamais de renommage ni de suppression, sinon un nouveau topic `.v2`.
- **Producers** : `acks=all`, idempotence, attente de l'accusé de réception avant de rendre la main.
- **Consumers** : idempotents (un message peut arriver deux fois, jamais zéro) ; on n'avale jamais une exception dans un listener ; `NonRetryableException` pour une donnée invalide.
- **Configuration** : variables d'environnement ; secrets dans `back/.env` (jamais commité), variables scellées sur Railway.

## Comment on travaille une étape

1. **Réviser** : Claude ouvre l'étape par une question sur une étape précédente.
2. **Prédire** : avant chaque vérification, tu dis ce que tu attends (partition, offset, retard, nombre de messages).
3. **Construire** : Claude écrit le code par petits morceaux et l'explique dans le chat (la notion Kafka, le parallèle Spring, ce qui casserait sans) ; tu relis et poses tes questions. Lignes « Toi » : ce que tu fais toi-même (Initializr, lancer, manipuler).
4. **Observer** : tu lances, puis compares à ta prédiction.
5. **Casser exprès** : la ligne « Casse » de l'étape.
6. **Expliquer** : Claude te pose les questions « À expliquer » ; l'étape passe ✅ quand tes réponses tiennent. Une ligne au [journal](#journal), puis commit et tag par toi.

Après les étapes 3, 6 et 9 : synthèse. Tu redessines le pipeline de mémoire et dis où un message peut être dupliqué, retardé ou perdu.

Règles du back, en plus de CLAUDE.md :
- Claude ne lance ni Docker, ni les services, ni les commandes Kafka : c'est toi qui observes. Il vérifie seulement la compilation (`mvn -q compile` dans `back/`).
- Pas de tests (K4).
- Explications dans le chat, en 1–2 phrases, avec un parallèle Spring ou base de données.
- Ne pas hésiter à mettre à jour [learning/kafka.md](../../learning/kafka.md) (notions apprises, en court) dès qu'une notion est vue ou précisée.
- Dépendances : celles du tableau « Modules » ; toute autre se demande. `docs/README.md` suit chaque ajout.

## Décisions

| # | Sujet | Décision |
|---|---|---|
| K1 | Emplacement | ✅ Dossier `back/` dans ce dépôt, tags `back-etape-N` |
| K2 | Qui écrit quoi | ✅ Claude écrit le code, une sous-étape à la fois, en expliquant chaque choix ; tu génères les applis avec Initializr, tu lances, observes et casses |
| K3 | ARCHITECTURE D5 : « monolithe modulaire, pas de microservices » | ✅ Exception assumée pour apprendre (D18) : `maylee-api` reste le seul back appelé par le front (monolithe modulaire : module `recipes`, puis `tasks`), les workers sont des programmes séparés reliés par Kafka |
| K4 | Tests | ✅ Aucun |
| K5 | Création des projets | ✅ Spring Initializr, sans corrigé |
| K6 | IA | Proposé : Mistral, offre gratuite (« Experiment »), `mistral-small-latest` en réponse JSON ; Groq (gratuit) en secours. N'envoyer que le prospectus public et des préférences anonymes : l'offre gratuite peut servir à entraîner les modèles. À confirmer à l'étape 8 |
| K7 | Hébergement | ✅ Railway (étape 11) |
| K8 | Tables enrichies à partir de `recipe_suggestion` (`recipes` en `jsonb`) | À trancher quand un besoin arrive (liste de courses par ingrédient, favoris, recherche). Options : vue SQL sur le `jsonb` ; tables normalisées écrites par le même listener, dans la même transaction ; 2e listener dans un autre groupe, avec sa propre table. Les données de l'utilisateur (favoris, ingrédients cochés) vont toujours dans une table à part qui pointe vers `(user_id, week_id, recipe.id)`, car un rejeu écrase la projection |

## Modules et dépendances

Applis : Spring Initializr, Maven, Java 21, Jar, configuration YAML, groupe `dev.maylee`, la même version de Spring Boot partout (la stable par défaut). Dézippe dans `back/<module>`, puis remplace le `<parent>` du pom par `maylee-parent` (`<relativePath>../pom.xml</relativePath>`). Retire `src/test` et les starters `*-test` (K4). Lombok inutile : les records suffisent.

| Module | Étape | Type | Dépendances Initializr | À ajouter dans le pom |
|---|---|---|---|---|
| `maylee-parent` | 1 | pom parent, écrit à la main | — | parent `spring-boot-starter-parent`, liste des modules |
| `maylee-common` | 1 | bibliothèque, écrite à la main | — | `spring-boot-starter-kafka`, `spring-boot-starter-jackson` |
| `worker-fetcher` | 1 | appli sans web | Spring for Apache Kafka | `maylee-common` ; `org.apache.pdfbox:pdfbox` (étape 8, version à préciser) |
| `worker-extractor` | 2 | appli sans web | Spring for Apache Kafka | `maylee-common` ; `maylee-llm` (étape 3) |
| `maylee-llm` | 3 | bibliothèque, écrite à la main | — | `maylee-common` ; `spring-boot-starter-restclient` (étape 8) |
| `worker-recipe-generator` | 4 | appli sans web | Spring for Apache Kafka | `maylee-common`, `maylee-llm` |
| `maylee-api` | 5 | appli web | Spring Web, Spring for Apache Kafka, Spring Data JPA, PostgreSQL Driver, Flyway Migration, Validation, Spring Boot Actuator | `maylee-common` ; `flyway-database-postgresql` si Initializr ne l'a pas mis |
| `worker-price-history` | 10 | appli sans web | Spring for Apache Kafka Streams | `maylee-common` |

## Poste de travail (vérifié le 14/11/2026)

- JDK 25 (compile pour Java 21), Maven 3.9.9, Docker 27.1 et Compose 2.29.
- Acquis du tuto `C:\Dev\tutos\kafka` : compose KRaft, topic déclaré, producer JSON avec callback. Pas encore fait : un listener. L'étape 1 est en partie une révision.
- Lancer un service : une configuration VS Code par service, ou en PowerShell `$env:FLYER_WEEK="2026-W46"; mvn -pl worker-fetcher spring-boot:run` après `mvn -q install` dans `back/` (sinon `maylee-common` est introuvable).
- Arrêt brutal (équivalent de `kill -9`) : Gestionnaire des tâches, ou `Stop-Process -Id <pid> -Force` (PID affiché au démarrage de Spring Boot). Ctrl+C fait un arrêt propre.

## Vue d'ensemble

| Étape | Notion Kafka | Statut |
|---|---|---|
| 0 — Kafka sans code | topics, partitions, offsets, groupes | ✅ |
| 1 — Premier producer | sérialisation, clé, accusé de réception | ✅ |
| 2 — Premier consumer | groupe, offset, reprise | ✅ |
| 3 — Lire, transformer, écrire | au moins une fois, doublons | ✅ |
| 4 — Une demande par utilisateur | partitionnement, parallélisme, rebalance | ✅ |
| 5 — Premier bout en bout | consumer idempotent | ✅ |
| 6 — Quand ça casse | retry, backoff, DLT, message empoisonné | ✅ |
| 7 — Rejouer | reset d'offsets, rétention | ✅ |
| 8 — Vraie IA, vrai prospectus | traitements lents, quotas, claim check | 🔄 |
| 9 — Profils utilisateurs | topic compacté, outbox | ⬜ |
| 10 — Historique des prix | Kafka Streams, KTable | ⬜ |
| 11 — Déployer sur Railway | adresses annoncées, exploitation | ⬜ |

---

## Étape 0 — Kafka sans code

Manipuler à la main, avant tout Java : Spring cacherait le fonctionnement. Notions : broker, topic, partition, offset, clé, groupe, retard (lag).

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Claude | `back/docker-compose.yml` : `apache/kafka:4.4.0` en KRaft, Kafbat UI `v1.5.0` (à la place de `provectuslabs/kafka-ui`, plus maintenu) sur le port 8090, conteneur `maylee-kafka`, écoute `localhost:9092` pour l'hôte et `kafka:19092` pour les conteneurs | `docker compose up -d` dans `back/`, puis http://localhost:8090 : le cluster `maylee` est en ligne avec 1 broker | ✅ |
| 2 | Toi | Dans le conteneur (`docker exec -it maylee-kafka bash`, `cd /opt/kafka/bin`) : topic `sandbox.test` à 3 partitions, messages `clé:valeur`, relecture avec partition et offset | Une même clé tombe toujours dans la même partition | ✅ |
| 3 | Toi | Deux consumers dans le groupe `test-a`, un dans `test-b` ; puis consumers arrêtés, 5 messages produits, relance d'un consumer de `test-a` | `test-a` se partage les messages, `test-b` reçoit tout ; LAG à 5, puis 0 | ✅ |

```bash
./kafka-topics.sh --bootstrap-server localhost:9092 --create --topic sandbox.test --partitions 3 --replication-factor 1
./kafka-console-producer.sh --bootstrap-server localhost:9092 --topic sandbox.test --reader-property parse.key=true --reader-property key.separator=:
./kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic sandbox.test --from-beginning --formatter-property print.key=true --formatter-property print.partition=true --formatter-property print.offset=true
./kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic sandbox.test --group test-a --from-beginning
./kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group test-a
```

Casse : création automatique encore active, produis dans un topic au nom mal tapé : il est créé sans rien dire. Puis désactive-la (`KAFKA_AUTO_CREATE_TOPICS_ENABLE: 'false'`).
À expliquer : pourquoi deux consumers d'un même groupe se partagent les messages alors que deux groupes reçoivent tout ; pourquoi un 4e consumer dans `test-a` resterait inactif ; pourquoi `--from-beginning` ne relit rien la 2e fois avec le même groupe ; où sont les messages après lecture.
Pièges : sans clé, le producer remplit un lot par partition (pas un tourniquet) ; l'ordre n'existe que dans une partition ; depuis un autre conteneur, `localhost:9092` ne désigne pas le broker (adresse annoncée, étape 11).

## Étape 1 — Premier producer : le fetcher

Le fetcher lit le prospectus d'exemple, publie un `FlyerFetched` dans `recipes.promos.raw`, puis s'arrête. Notions : sérialisation (clé texte, valeur JSON), clé, `acks=all`, producer idempotent, envoi asynchrone, topics déclarés par l'appli.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Claude | `maylee-parent` (Spring Boot 4.2.0), `maylee-common` (records `FlyerFetched`, `Topics`, `WeekIds`), `back/.gitignore` | Compilation OK | ✅ |
| 2 | Toi + Claude | `worker-fetcher` (Initializr, par toi) ; `recipes.promos.raw` déclaré par un bean `NewTopic` ; config producer commune (`maylee-kafka.yml`) : `StringSerializer`, `JacksonJsonSerializer`, `acks: all`, `enable.idempotence: true`, `spring.json.add.type.headers: false` | Au démarrage, le topic apparaît | ✅ |
| 3 | Claude | Prospectus d'exemple dans les ressources du fetcher, au format `produit \| catégorie \| prix \| unité \| oui/non` (11 produits alimentaires, une perceuse, un plaid) ; `FlyerFetchJob` (`ApplicationRunner`) : `send(topic, weekId, event).get(30, SECONDS)`, log de la partition et de l'offset, fin du programme | `FLYER_WEEK` = `2026-W46` puis `2026-W47` : deux messages, semaine en clé ; même semaine relancée : même partition, offset suivant ; broker arrêté : erreur au délai | ✅ |

Casse : retire le `.get()` et arrête le broker : le programme finit avec le code 0, alors que rien n'est parti (un cron n'y verrait que du feu).
À expliquer : ce que garantit `acks=all`, et le risque avec `acks=0` ; pourquoi attendre `send()` ici (dans une API web : un callback) ; ce que fait l'idempotence (pas de doublon quand un lot est renvoyé) et ce qu'elle ne fait pas (relancer le programme = nouveau message) ; pourquoi la semaine en clé.
Par rapport au tuto : config en YAML seulement (ta `ProducerFactory` maison faisait ignorer la section `producer` du YAML).

## Étape 2 — Premier consumer : l'extractor écoute

L'extractor tourne en continu et logue chaque prospectus reçu (semaine, taille), sans rien transformer. Notions : `@KafkaListener`, groupe, désérialisation, commit d'offset, `auto-offset-reset`, reprise, retard.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Toi + Claude | `worker-extractor` (Initializr par toi, `spring.main.web-application-type: none`) ; config consumer commune : `auto-offset-reset: earliest`, `StringDeserializer`, `ErrorHandlingDeserializer` qui délègue à `JacksonJsonDeserializer`, `spring.json.use.type.headers: false`, `spring.json.trusted.packages: dev.maylee.common.events.*` ; listener du groupe `promo-extractor`, type attendu dans `spring.json.value.default.type` (attribut `properties` du listener) | Le log apparaît moins d'une seconde après le fetcher | ✅ |
| 2 | Toi | Extractor arrêté, fetcher lancé 3 fois, redémarrage ; puis une 2e instance ; puis le groupe `promo-extractor-2` | Les 3 messages manqués sont lus, retard 3 → 0 ; les 3 partitions se partagent entre les 2 instances ; le nouveau groupe relit tout | ✅ |

À expliquer : qui stocke l'offset d'un groupe (le broker, topic `__consumer_offsets`) et quand Spring le commite (après le listener, pour chaque lot du `poll()`) ; `earliest` contre `latest`, qui ne jouent que pour un groupe sans offset commité ; ce qui se passe si le programme plante au milieu d'un message (relu : « au moins une fois »).
Pièges : changer de `groupId` crée un nouveau lecteur ; sans `ErrorHandlingDeserializer`, un message illisible bloque le consumer (rôle complet à l'étape 6) ; un listener qui dépasse 5 minutes (`max.poll.interval.ms`) est exclu du groupe (étape 8).

## Étape 3 — Lire, transformer, écrire : l'extractor complet

L'extractor transforme le prospectus en `PromosExtracted` et le publie dans `recipes.promos.items`, avec une IA factice. Notions : consume-transform-produce, « écrire, puis commiter », doublons en sortie, événement autoporteur.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Claude | `maylee-llm` : `LlmClient`, `FakeLlmClient` (lit le format d'exemple, ignore le non-alimentaire), `PromoDraft` (promo brute de l'IA) ; `PromoNormalizer` dans l'extractor (catégories, prix plausibles, doublons, dates du lundi au dimanche) ; records `PromosExtracted`, `PromoItem` | Compilation OK | ✅ |
| 2 | Claude | Topic `recipes.promos.items` (rétention d'un an) ; listener : extraire, normaliser, publier, attendre l'accusé avant de rendre la main | Un message de 11 promos | ✅ |
| 3 | Toi + Claude | `Thread.sleep(15_000)` après l'envoi, fetcher lancé, arrêt brutal pendant la pause, redémarrage ; puis retirer la pause | Deux messages pour la même semaine | ✅ |

À expliquer : pourquoi publier avant de commiter l'offset d'entrée ; pourquoi des doublons avec un code correct, et pourquoi on les accepte (les consumers suivants les absorbent) ; pourquoi l'événement porte toutes les promos plutôt qu'un identifiant ; ce que changeraient les transactions Kafka (écriture et commit atomiques).
Pièges : envoyer sans attendre l'accusé (la semaine est perdue sans bruit) ; attraper toutes les exceptions (Spring commite comme si tout allait bien) ; après un arrêt brutal, le redémarrage peut attendre 45 s (`session.timeout.ms`).

## Étape 4 — Une demande par utilisateur : clés et partitions

Le planner publie une `RecipeRequest` par utilisateur (clé `userId`), le generator en fait des `RecipesSuggested`. Notions : clé → partition (hachage, modulo le nombre de partitions), ordre par clé, parallélisme limité par les partitions, `concurrency`, rebalance, fan-out, clé chaude.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Claude | Records `RecipeRequest`, `RecipesSuggested`, `Recipe`, `Ingredient` | Compilation OK | ✅ |
| 2 | Toi + Claude | `worker-recipe-generator` (Initializr, par toi) ; `GeneratorProperties` (`MAYLEE_USERS`, portions, recettes par semaine, `concurrency`) ; planner (groupe `recipe-planner`) : topic `recipes.requests`, une demande par utilisateur, tous les envois puis `CompletableFuture.allOf(...).get(30, SECONDS)` | `MAYLEE_USERS=liam,sophie,paul,lea,max` : 5 demandes ; chaque utilisateur garde sa partition d'une semaine à l'autre | ✅ |
| 3 | Claude | `RecipeAssembler`, recettes factices dans `FakeLlmClient` (`RecipeDraft`) | Compilation OK | ✅ |
| 4 | Claude | Generator (groupe `recipe-generator`, `concurrency = "${maylee.generator.concurrency:1}"`) : topic `recipes.suggested`, clé `userId` | `concurrency` 3 : 3 threads ; 4 : un thread sans partition ; 2e instance : rebalance dans les logs ; bonus : `group.protocol: consumer` (rebalance piloté par le broker) | ✅ |

À expliquer : pourquoi `userId` ici et `weekId` avant ; pourquoi plus de consumers que de partitions ne sert à rien ; pourquoi ajouter des partitions déplace des clés et casse leur ordre ; ce qui arrive si le planner plante après 3 envois sur 5 (doublons, absorbés à l'étape 5).
Pièges : avec la semaine en clé, tout irait dans une partition (clé chaude) ; 5 utilisateurs sur 3 partitions ne se répartissent pas forcément bien ; une rebalance pendant un traitement peut le faire refaire ailleurs.

## Étape 5 — Premier bout en bout : l'API

`maylee-api` lit `recipes.suggested`, enregistre dans Postgres et sert en REST. Notions : consumer idempotent, projection (table construite à partir des événements), découplage, « commit en base, puis commit de l'offset ».

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Toi + Claude | `maylee-api` (Initializr, par toi) ; Postgres dans le compose, Flyway `V1__recipe_suggestion.sql` (une ligne par `(user_id, week_id)`, contrainte d'unicité), entité et repository (Claude) | L'API démarre, la table existe | ✅ |
| 2 | Claude | `RecipeSuggestionsConsumer` (groupe `maylee-api`, `@Transactional`) : d'abord une insertion simple (voir Casse), puis un upsert qui ignore un événement au `generatedAt` plus ancien | Fetcher relancé : toujours une ligne par utilisateur et semaine, `updated_at` plus récent ; un vieux message republié depuis Kafbat UI est ignoré | ✅ |
| 3 | Claude | `RecipesController` : `GET /api/recipes/suggestions?week=2026-W46` (sans `week` : la plus récente), `GET /api/recipes/weeks`, en-tête `X-User-Id`, 404 en ProblemDetail ; CORS (`CORS_ALLOWED_ORIGINS` : `ionic serve` et l'APK, d'origine `https://localhost`) | `curl -H "X-User-Id: liam" http://localhost:8080/api/recipes/suggestions` renvoie 3 recettes | ✅ |
| 4 | Toi | API arrêtée, fetcher relancé, API redémarrée | Elle rattrape son retard seule | ✅ |

Casse : avec l'insertion simple, relance le fetcher pour la même semaine : contrainte d'unicité violée, 10 tentatives immédiates, puis le message est abandonné (retard à 0, base inchangée). C'est le comportement par défaut que l'étape 6 remplace.
À expliquer : pourquoi l'API n'appelle jamais les workers ; pourquoi l'upsert et `generatedAt` rendent doublons et rejeux sans effet ; ce qui arrive si l'API plante entre le commit en base et celui de l'offset ; où est la vérité (dans le topic : la table se reconstruit, étape 7).
Pièges : comparer sur l'heure de réception plutôt que sur `generatedAt` ; laisser Hibernate créer le schéma au lieu de Flyway.
Débloque le front : le branchement de l'API dans Courses, à la place des données d'exemple de C3.

## Étape 6 — Quand ça casse : retries, backoff et DLT

Un message en échec est retenté avec des délais croissants, puis mis de côté dans `<topic>.DLT` sans bloquer les suivants ; un message illisible y va directement. Notions : erreur à retenter ou non, retries bloquants, backoff exponentiel, DLT, en-têtes d'erreur, message empoisonné.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Claude | `NonRetryableException` ; `FAKE_LLM_FAILURE_RATE` dans `FakeLlmClient` ; prospectus vide → `NonRetryableException` | Compilation OK | ✅ |
| 2 | Claude | Config d'erreurs commune : `DefaultErrorHandler` avec `DeadLetterPublishingRecoverer` et `ExponentialBackOffWithMaxRetries(4)` (1 s, ×2, 10 s max), `addNotRetryableExceptions(NonRetryableException.class)` ; deux `KafkaTemplate` (JSON, et octets bruts pour les messages illisibles) ; topics `.DLT` avec autant de partitions que l'origine | Taux 0.5 : échecs puis réussites ; taux 1 : après ~15 s, la demande est dans `recipes.requests.DLT` avec ses en-têtes ; republiée depuis Kafbat UI (taux 0) : recettes générées | ✅ |
| 3 | Toi | Message empoisonné `{ pas du json` produit dans `recipes.promos.raw` depuis Kafbat UI | En DLT sans retry, le prospectus suivant passe ; pendant des retries, la partition attend, les autres continuent | ✅ |

Casse : remets un instant l'insertion simple de l'étape 5 : le message n'est plus perdu, il finit en DLT. Une violation de contrainte, faut-il la retenter ?
À expliquer : pourquoi retenter une donnée invalide ne sert à rien ; pourquoi la DLT a au moins autant de partitions que l'origine (même numéro de partition) ; ce que coûtent les retries bloquants, et l'alternative `@RetryableTopic` (la partition continue, l'ordre est perdu) ; pourquoi une DLT se surveille.
Pièges : un backoff total plus long que `max.poll.interval.ms` ; republier un message illisible avec le template JSON (ré-encodé en base64).

## Étape 7 — Rejouer l'historique

Reconstruire la table de l'API depuis le topic, puis régénérer une semaine passée sans relire le prospectus. Rien à coder. Notions : le journal comme source de vérité, reset d'offsets (`--dry-run`, `--execute`), rétention, segments, nouvelle projection = nouveau groupe.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Toi | API arrêtée, table vidée, offsets de `maylee-api` remis au début, API redémarrée | Même nombre de lignes, mêmes recettes ; un reset sur un groupe actif est refusé | ✅ |
| 2 | Toi | Generator arrêté, offsets de `recipe-generator` placés à une date (`--to-datetime`), redémarrage | Recettes recalculées sans relire le prospectus | ⏭️ sautée |

```bash
docker exec -it maylee-postgres psql -U maylee -d maylee -c "truncate recipe_suggestion"
docker exec -it maylee-kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group maylee-api --topic recipes.suggested --reset-offsets --to-earliest --dry-run
docker exec -it maylee-kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --group maylee-api --topic recipes.suggested --reset-offsets --to-earliest --execute
```

À expliquer : pourquoi le reset exige un groupe arrêté ; rejouer (même groupe) contre nouvelle projection (nouveau groupe, l'ancienne table continue de vivre) ; pourquoi `recipes.promos.items` garde un an et pas `recipes.requests` (des faits à analyser contre des ordres de travail) ; ce que veut dire `earliest` quand la rétention a déjà supprimé des messages.
Pièges : rejouer un groupe qui produit republie tout en aval (quota de l'IA) ; la rétention supprime des segments entiers, pas à la seconde ; `--to-datetime` est lu en UTC.

## Étape 8 — Vraie IA, vrai prospectus

La lenteur d'abord avec l'IA factice (sans quota), puis la vraie IA (K6) et un vrai PDF Lidl. Notions : traitement lent et `max.poll.interval.ms`, `max.poll.records`, quotas (429) absorbés par les retries, erreurs définitives en DLT, limite de taille et claim check, réponses du modèle à valider.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Claude | `FAKE_LLM_DELAY` dans `FakeLlmClient` | Compilation OK | ✅ |
| 2 | Toi + Claude | Provoquer puis corriger le dépassement (voir Casse) ; réglages finaux des consumers lents : `max-poll-records: 1`, `max.poll.interval.ms: 900000` | Plus de rebalance pendant un traitement long | 🔄 |
| 3 | Claude | `MistralLlmClient` (`RestClient`, réponse JSON imposée, `LLM_TIMEOUT`) ; brouillons tolérants (nombres reçus en texte, puis normalisation) ; `FileFlyerSource` (PDFBox, `FLYER_FILE`) ; `back/.env` avec `LLM_PROVIDER` et `MISTRAL_API_KEY` | Compilation OK | 🔄 |
| 4 | Claude | Classement des erreurs HTTP de l'IA : 408, 429, 5xx et coupures à retenter ; autres 4xx → `NonRetryableException` | Clé fausse : 401, DLT sans retry ; 5 utilisateurs : 429 absorbés par les retries ; promos plausibles | 🔄 |
| 5 | Claude | Facultatif : claim check (au-delà de ~900 Ko, contenu en base, le message porte l'identifiant) | Un gros prospectus passe | ⬜ |

Casse : `max.poll.interval.ms` à 10 s. (a) Délai factice de 20 s : exclusion du groupe, rebalance, la même demande retraitée en boucle. (b) Délai de 6 s, generator arrêté pendant que 5 demandes arrivent, puis relancé : le lot dépasse 10 s ; avec `max-poll-records: 1`, plus de problème.
À expliquer : ce qui se passe au-delà de `max.poll.interval.ms` ; pourquoi `max-poll-records: 1` pour un traitement lent (500 par lot par défaut) ; pourquoi le message ne transporte pas le PDF.
Pièges : un prospectus fait d'images donne un texte vide avec PDFBox (à tester tôt) ; un mauvais prompt remplit la DLT : corriger, puis rejouer (étape 7) ; garder `MAYLEE_GENERATOR_CONCURRENCY=1` avec une offre gratuite.

## Étape 9 — Profils utilisateurs : topic compacté et outbox

De vrais profils (portions, recettes par semaine, exclusions) remplacent `MAYLEE_USERS`, gérés par l'API et transmis par le topic compacté `users.profiles` : Kafka sert ici de table. Notions : compaction, tombstone, topic comme table, double écriture, outbox.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Claude | Table `user_profile`, `GET` / `PUT /api/users/me/profile`, `DELETE /api/users/me`, record `UserProfile`, table `outbox` (id, topic, clé, contenu, créée le, publiée le) | Endpoints OK | ⬜ |
| 2 | Claude | Profil et ligne d'outbox dans la même transaction ; relais toutes les secondes (`order by id … for update skip locked`, envoi, accusé, marquage) ; `users.profiles` compacté (en local : `segment.ms=60000`, `min.cleanable.dirty.ratio=0.01`, `delete.retention.ms=60000`) | Kafka arrêté pendant une modification, puis relancé : l'événement part, rien n'est perdu | ⬜ |
| 3 | Claude | Dans le generator : listener qui relit tout `users.profiles` à chaque démarrage (`partitionOffsets` à 0, `@Payload(required = false)` pour les tombstones) et tient une map ; le planner s'en sert | 5 modifications puis, quelques minutes plus tard, une seule version ; utilisateur supprimé : tombstone, plus de recettes ; generator redémarré : profils rechargés sans l'API | ⬜ |

À expliquer : pourquoi la compaction plutôt qu'une rétention en temps ; pourquoi `save()` puis `send()` n'est pas fiable, et ce que garantit l'outbox ; ce qu'est un tombstone et pourquoi il disparaît aussi ; pourquoi l'outbox livre « au moins une fois ».
Pièges : la compaction n'est pas immédiate (garder la dernière version) ; un topic compacté refuse les messages sans clé ; au démarrage, le planner peut recevoir des promos avant d'avoir chargé les profils.
Débloque le front : un écran Profil (pas encore planifié).

## Étape 10 — Historique des prix avec Kafka Streams

`worker-price-history` tient, pour chaque produit, le prix le plus bas, le dernier prix et les semaines en promo, dans le topic compacté `recipes.prices.history`. Premier traitement avec un état. Notions : Kafka Streams (une bibliothèque, pas un serveur), KStream et KTable, changement de clé et topic de repartition, agrégation, state store et changelog, `application.id`.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Toi + Claude | `worker-price-history` (Initializr, par toi) ; record `PriceStats(product, minPrice, lastPrice, weeks)` et `ProductKeys.normalize` (Claude) | Compilation OK | ⬜ |
| 2 | Claude | `application-id: price-history` ; topologie : `stream` → `flatMapValues(items)` → `selectKey(normalize)` → `groupByKey` (nommé `by-product`) → `aggregate` (store `price-stats`) → `toStream` → `to("recipes.prices.history")`, Serdes `JacksonJsonSerde` | Topics internes `…-by-product-repartition` et `…-price-stats-changelog` ; semaines W44, W45, W46 : stats justes ; une semaine republiée ne compte pas deux fois ; redémarrage : état restauré | ⬜ |
| 3 | Claude | Facultatif : « meilleur prix depuis 8 semaines » dans les recettes | Mention visible dans une recette | ⬜ |

Casse : change `application.id` : l'état repart de zéro, avec de nouveaux topics internes.
À expliquer : KStream (flux de faits) et KTable (dernier état par clé) ; pourquoi changer la clé crée un topic de repartition ; où vit l'état (RocksDB local, sauvegardé dans le changelog) ; ce qu'est `application.id`.
Pièges : un Serde oublié ne se voit qu'à l'exécution ; des opérations non nommées changent de nom de topic interne quand la topologie change ; les noms de produits varient d'une semaine à l'autre (normaliser la clé).

## Étape 11 — Déployer sur Railway

Broker, Postgres, API, extractor et generator en continu ; fetcher en tâche planifiée le lundi. Notions : listeners et adresses annoncées, volume du broker, broker unique, tâche planifiée qui doit se terminer, surveillance du retard.

| # | Qui | À faire | À vérifier | Statut |
|---|---|---|---|---|
| 1 | Toi | En local d'abord : `KAFKA_ADVERTISED_LISTENERS` avec un nom que l'hôte ne peut pas joindre | Le fetcher joint le broker, puis échoue au délai : tu reconnais le symptôme | ⬜ |
| 2 | Claude | `Dockerfile` commun (argument `MODULE`), section Railway dans `docs/README.md` | L'image se construit (lancé par toi) | ⬜ |
| 3 | Toi | Projet Railway, 6 services : Kafka (`apache/kafka:4.4.0`, volume sur `/var/lib/kafka/data`, aucun domaine public, `KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://${{RAILWAY_PRIVATE_DOMAIN}}:9092`, `KAFKA_HEAP_OPTS=-Xmx384m -Xms384m`, `RAILWAY_RUN_UID=0`), Postgres, `maylee-api` (domaine public, healthcheck `/actuator/health`), extractor, generator, fetcher (Cron `0 5 * * 1`) ; partout `KAFKA_BOOTSTRAP_SERVERS=${{Kafka.RAILWAY_PRIVATE_DOMAIN}}:9092` et `JAVA_TOOL_OPTIONS=-Xmx256m -XX:+UseSerialGC` ; `MISTRAL_API_KEY` en variable scellée | Le fetcher finit avec le code 0 ; l'URL publique renvoie les recettes et l'appli les affiche ; Kafka redéployé : topics et offsets conservés | ⬜ |

Coût (à revérifier) : plan Hobby à 5 $/mois, usage inclus jusqu'à 5 $ ; ce pipeline occupe 1,5 à 2,5 Go de RAM, soit environ 15 à 25 $/mois. Kafbat UI se déploie le temps d'une vérification, puis se supprime.
À expliquer : ce qu'est une adresse annoncée, et pourquoi une mauvaise valeur donne « connexion réussie, puis délai dépassé » ; pourquoi le broker a besoin d'un volume ; pourquoi le fetcher est une tâche planifiée ; ce qu'implique un broker unique.
Pièges : exposer le broker publiquement sans authentification ; le Cron est en UTC (6 h à Paris en hiver, 7 h en été) ; une tâche qui ne se termine pas fait sauter les suivantes ; la heap par défaut du broker (1 Go) facturée tout le mois.
Débloque le front : les recettes sur le téléphone, avec l'API déployée en HTTPS.

## Ensuite

Une étape chacun, au choix : plusieurs brokers (`min.insync.replicas`, élection de leader), transactions et exactly-once, Schema Registry, retries non bloquants (`@RetryableTopic`), share groups, observabilité (métriques, alerte sur le retard, traces), Debezium à la place du relais de l'outbox, sécurité (TLS, SASL, ACL).

## Côté front

| Étape back | Débloque côté front ([shopping/TODO.md](../shopping/TODO.md)) |
|---|---|
| aucune | C1 navigation, C2 liste de courses, C3 recettes d'exemple |
| 5 | Branchement de l'API (semaine courante, liste des semaines) |
| 9 | Écran Profil |
| 11 | Recettes sur le téléphone, API en HTTPS |

## Journal

Une ligne par étape terminée : ce qui t'a surpris.

- **Étape 1** (03/12/2026) : W46 et W47 dans la même partition. Deux clés peuvent partager une partition ; ce qui casse l'ordre, c'est changer le nombre de partitions (une même clé change de partition).
- **Étape 2** (04/12/2026) : un consumer arrêté ne perd rien, il prend du retard ; changer de `groupId` crée un nouveau lecteur qui relit tout.
- **Étape 3** (04/12/2026) : un code correct produit quand même des doublons (crash entre la publication et le commit) ; on les accepte et on les absorbe plus loin.
- **Étape 4** (04/12/2026) : le parallélisme est plafonné par les partitions (un 4e thread reste sans rien) ; les doublons d'amont se propagent à chaque étage.
- **Étape 5** (05/12/2026) : `__consumer_offsets` montre un commit par partition et par lot, pas par message (5 messages → 4 commits) ; du prospectus extrait à la ligne en base, environ une demi-seconde.
- **Étape 6** (05/12/2026) : pendant le backoff, c'est le thread qui dort, pas seulement la partition (1 thread : toutes les partitions attendent ; 3 threads : chacune à son rythme) ; un message illisible n'atteint même pas le listener.
- **Étape 7** (05/12/2026) : la table reconstruite n'est pas l'ancienne table, c'est ce que dit le topic (`W46` plus récent : les messages abandonnés en DLT existaient toujours dans le topic).
