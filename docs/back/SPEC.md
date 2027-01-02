# Spec du back — comment c'est construit

Le back des recettes du module Courses : programmes, contrat Kafka, conventions, modules. Ailleurs : avancement et journal dans [ETAPES.md](ETAPES.md), décisions K dans [DECISIONS.md](../DECISIONS.md), vue d'ensemble du projet dans [ARCHITECTURE.md](../ARCHITECTURE.md).

## Ce qu'on construit

Les recettes de la semaine du module Courses (côté front : [shopping/ETAPES.md](../shopping/ETAPES.md)). Chaque jeudi, ou à la demande d'un admin (K12), le fetcher télécharge le catalogue Lidl en ligne, qui va en général du jeudi au mercredi (K11), et publie son texte ; l'extractor en tire les promos ; le generator écrit avec l'IA une liste de recettes commune à la semaine ; l'API la range dans Postgres (une ligne par recette) et la sert au front ; plus tard, filtrée et triée selon le profil de chacun (K10). En parallèle, price-history tient l'historique des prix de chaque produit. Si l'IA tombe en panne, le travail attend dans les topics et l'API sert les recettes déjà calculées. Le front ne parle qu'à l'API, jamais à Kafka.

```
back/                            Maven multi-module (maylee-parent)
├─ docker-compose.yml            kafka, Kafbat UI, postgres (étape 5)
├─ prod/                         mise en ligne seulement : Dockerfile
├─ maylee-common/                événements (records), noms des topics, config Kafka commune
├─ maylee-llm/                   IA factice (étape 3), vraie IA (étape 8)
├─ worker-fetcher/               recipes.fetch.requested, et chaque jeudi → recipes.promos.raw
├─ worker-extractor/             promo-extractor : raw → recipes.promos.items
├─ worker-recipe-generator/      recipe-generator : items → recipes.generated
├─ maylee-api/                   maylee-api : recipes.generated → Postgres → REST
└─ worker-price-history/         price-history (Kafka Streams) : items → recipes.prices.history
```

## Contrat : topics et événements

Les programmes ne se connaissent pas : ils partagent seulement ces topics et ces formats. Tout changement passe d'abord par ce tableau.

Dans `maylee-common` (`dev.maylee.common`) : `kafka/` (`Topics` : les noms ; `TopicsConfig` : tous les topics, déclarés par chaque programme ; `KafkaErrorConfig` : nouveaux essais et DLT), `week/WeekIds`, `product/ProductKeys` (nom d'un produit sans accents, majuscules ni ponctuation, pour comparer), `events/promo/` (prospectus et promos), `events/recipe/` (demandes et recettes). Les workers et `maylee-llm` restent à plat (classes package-private) tant qu'ils ont moins de ~6 classes.

| Topic | Clé | Valeur | Écrit par | Lu par (groupe) |
|---|---|---|---|---|
| `recipes.fetch.requested` | `weekId` | `FetchRequested` | maylee-api (admin), worker-fetcher (le jeudi à 6 h, `FETCH_CRON`) | worker-fetcher (`flyer-fetcher`) |
| `recipes.promos.raw` | `weekId` | `FlyerFetched` | worker-fetcher | worker-extractor (`promo-extractor`) |
| `recipes.promos.items` | `weekId` | `PromosExtracted` | worker-extractor | generator (`recipe-generator`), worker-price-history (`price-history`) |
| `recipes.generated` | `weekId` | `RecipesGenerated` | generator | maylee-api (`maylee-api`) |
| `<topic>.DLT` | clé d'origine | message en échec + en-têtes `kafka_dlt-*` | gestionnaire d'erreurs | toi, dans Kafbat UI |
| `recipes.prices.history` (compacté) | produit normalisé | `PriceStats` | worker-price-history | — |

```
FetchRequested(weekId, requestedAt)
FlyerFetched(weekId, store, source, content, fetchedAt, validFrom, validUntil)
PromosExtracted(weekId, store, items: List<PromoItem>, extractedAt)
  PromoItem(name, category, price, unit, validFrom, validUntil, requiresLidlPlus)
RecipesGenerated(weekId, recipes: List<Recipe>, generatedAt)
  Recipe(id, title, servings, prepMinutes, ingredients: List<Ingredient>, steps, promos)
  Ingredient(name, quantity, unit, onPromo)
PriceStats(product, unit, minPrice, lastPrice, lastWeek, weeks: SortedSet<String>)
```

Conventions :
- **Topics** : `<module>.<entité>[.<étape>]`, DLT `<topic>.DLT` ; 3 partitions, 1 réplica ; rétention 7 jours, 1 an pour `recipes.promos.items` (historique des prix). Déclarés par `TopicsConfig`, jamais créés automatiquement.
- **Classes des listeners** : nommées d'après leur rôle, comme leur groupe (`PromoExtractor` / `promo-extractor`), pas d'après le mécanisme ; méthodes `on<Message>`.
- **Groupes** : un par rôle, nommé d'après lui. Deux rôles ne partagent jamais un groupe ; deux instances d'un même rôle le partagent toujours.
- **Clés** : toujours une clé texte (`weekId` ou `userId`) ; elle décide de l'ordre et du parallélisme.
- **Événements** : records immuables de `maylee-common`, nommés au passé, en JSON **sans en-tête de type Java**, instants UTC en ISO-8601, semaines `2026-W46` calculées en Europe/Paris, moins de 1 Mo.
- **Évolution** : on ajoute des champs (les consumers ignorent les inconnus) ; jamais de renommage ni de suppression, sinon un nouveau topic `.v2`.
- **Producers** : `acks=all`, idempotence, attente de l'accusé de réception avant de rendre la main.
- **Consumers** : idempotents (un message peut arriver deux fois, jamais zéro) ; on n'avale jamais une exception dans un listener ; `NonRetryableException` pour une donnée invalide.
- **Configuration** : variables d'environnement, toutes listées dans `back/.env` (jamais commité, secrets compris) ; les `.yml` et `docker-compose.yml` y font référence par `${VARIABLE:défaut}`. Sur Railway : variables scellées.

## API : sécurité et comptes

Trois packages, chacun ne dépend que du suivant :
- `security` : règles d'accès, lecture du jeton, CORS ;
- `authentication` : inscription, connexion, déconnexion, sessions, `CurrentUser` et l'événement Spring `UserRegistered` (seules classes à utiliser depuis les autres modules) ;
- `users` : le compte.

Requêtes et réponses REST : records `public` dans le sous-package `dto/` du module (`XxxRequest`, `XxxResponse`) ; le reste du module à plat, package-private sauf besoin d'un autre module. Échanges Kafka dans `kafka/` (`recipes/kafka/` : `FetchRequester`, `GeneratedRecipesConsumer`) : ils appellent le service du module, jamais son repository.

Toute l'API demande un jeton (`Authorization: Bearer <jeton>`), sauf `login`, `register` et `/actuator/health` ; sans jeton valable : 401.

| Requête | Corps | Réponse |
|---|---|---|
| `POST /api/auth/register` | `username`, `password` (8 à 72), `invitationCode` | 201 `{ token, username }` ; 403 code faux ; 409 identifiant pris |
| `POST /api/auth/login` | `username`, `password` | 200 `{ token, username }` ; 401 |
| `POST /api/auth/logout` | — | 204, cet appareil seulement |
| `GET /api/auth/me` | — | 200 `{ username, admin }` |

- Dans un controller, l'utilisateur vient de `@AuthenticationPrincipal CurrentUser`, jamais d'un paramètre envoyé par le front.
- `/api/admin/**` : comptes admin seulement, sinon 403. Un compte devient admin en base : `update app_user set is_admin = true where username = '…';`.
- `INVITATION_CODE` vide : inscriptions fermées.
- `TOKEN_VALIDITY` : durée du jeton après la connexion (`30d` par défaut, `12h`…) ; dépassée : 401.

## API : recettes (module `recipes`)

| Requête | Rôle |
|---|---|
| `GET /api/recipes/suggestions?week=` | Recettes d'une semaine, la plus récente par défaut : `{ weekId, recipes, generatedAt }` ; 404 s'il n'y en a pas |
| `GET /api/recipes/weeks` | Semaines qui ont des recettes |
| `POST /api/admin/recipes/refresh` | Relancer les recettes de la semaine en cours : 202 ; 503 si Kafka est coupé ou injoignable |

Pour une autre semaine : publier à la main `{"weekId": "2026-W46"}` dans `recipes.fetch.requested`, avec la semaine en clé (Kafbat UI).

## API : tâches et catégories (module `tasks`)

Sous-packages `task` et `category`, chacun avec son `dto/` (`tasks/dto/` pour ce qui sert aux deux) ; chacun n'utilise de l'autre que son repository. Chacun ne voit que ses données : celles d'un autre compte répondent 404.

| Requête | Rôle |
|---|---|
| `GET /api/tasks?day=` | Tâches d'un jour, dans l'ordre |
| `GET /api/tasks/dates?from=&to=` | Jours qui ont au moins une tâche (calendrier) |
| `GET /api/tasks/pending?from=` | Tâches non cochées à partir d'un jour (rappels) |
| `POST /api/tasks` | Créer, en fin de journée |
| `PUT /api/tasks/{id}` | Modifier ; un changement de jour la met en fin de journée |
| `PUT /api/tasks/{id}/done` | Cocher ou décocher : `{ done }` |
| `PUT /api/tasks/order`, `PUT /api/categories/order` | Réordonner : `{ ids }` dans le nouvel ordre |
| `DELETE /api/tasks/{id}` | Supprimer |
| `GET /api/categories` | Catégories, dans l'ordre |
| `POST /api/categories`, `PUT /api/categories/{id}` | Créer, modifier : `{ label, color }` |
| `PUT /api/categories/default` | Catégorie par défaut : `{ id }`, ou `{}` pour aucune |
| `GET /api/categories/task-counts` | Nombre de tâches par id de catégorie |
| `DELETE /api/categories/{id}?replacementId=` | Supprimer ; ses tâches passent dans la remplaçante |

Catégories de départ (Santé, Travail, Sport) : créées par `CategoryService` à la réception de `UserRegistered`, dans la transaction de l'inscription.

## API : liste de courses (module `shopping`)

Sous-packages `list` (listes du compte), `item` (articles d'une liste) et `product` (produits à suggérer) ; `item` appelle `ShoppingListService` et `ProductService`, jamais l'inverse. Un article pointe vers son produit (`product_id`) et n'a ni nom ni catégorie à lui : « pates » s'affiche « Pâtes ». Un article appartient à une liste, qui appartient à un compte ; un nouveau compte a une liste « Courses ». Ses articles par défaut sont dans une liste à part (`is_default`), cachée, ni renommable ni supprimable. Listes et articles dans l'ordre d'ajout.

Liste de la semaine : aux premières recettes d'une semaine, `recipes` publie l'événement Spring `WeekRecipesReceived` ; si c'est la semaine en cours, `list` crée « Semaine du 7 janvier » (le jeudi, premier jour des promos) pour chaque compte, dans la même transaction. Pour copier les articles par défaut, `list` publie `ShoppingListCreated`, que reçoit `item`.

Les routes `GET` et `POST` des articles prennent `?listId=` ; sans lui, la première liste du compte (applis pas encore à jour).

| Requête | Rôle |
|---|---|
| `GET /api/shopping-lists` | Listes du compte : `{ id, name, weekId? }` ; `weekId` (`2026-W46`) seulement pour une liste de la semaine |
| `GET /api/shopping-lists/default` | Liste des articles par défaut : `{ id, name }` ; ses articles se lisent et se modifient par les routes ci-dessous, avec son `listId` |
| `POST /api/shopping-lists?withDefaults=` | Créer : `{ name }`, 30 caractères au plus ; `true` : avec une copie des articles par défaut, sinon vide |
| `PUT /api/shopping-lists/{id}` | Renommer : `{ name }` |
| `DELETE /api/shopping-lists/{id}` | Supprimer avec ses articles ; 409 si c'est la dernière du compte |
| `GET /api/shopping-items` | Articles de la liste, avec la catégorie de leur produit (`category`) et sa référence Lidl (`reference`, absente si ce n'est pas un produit Lidl) ; `categoryEditable` : faux pour un produit commun |
| `POST /api/shopping-items` | Ajouter : `{ name, quantity?, unit? }` ; un nom inconnu, au singulier comme au pluriel, devient un produit du compte ; même produit déjà à acheter et unités compatibles : quantités additionnées, dans la plus grande unité ; sans quantité, compte pour un |
| `PUT /api/shopping-items/{id}` | Modifier : `{ quantity?, unit?, category }` ; la catégorie change pour le produit, donc dans toutes les listes ; 409 pour celle d'un produit commun |
| `PUT /api/shopping-items/{id}/checked` | Mettre dans le panier ou l'en retirer : `{ checked }` |
| `DELETE /api/shopping-items/{id}` | Supprimer un article ; son produit reste |
| `GET /api/shopping-products` | Produits à suggérer : `{ name, category }`, sans référence Lidl, communs (`user_id` absent) et ceux du compte |
| `GET /api/products` | Les mêmes, noms seuls : pour les applis pas encore à jour, à supprimer ensuite |

`category`, dans l'ordre du magasin : `produce` (fruits et légumes), `bakery` (pain), `meat` (viandes), `fish` (poissons), `dairy` (crèmerie), `grocery` (épicerie), `drinks` (boissons), `frozen` (surgelés), `household` (maison et hygiène), `other` (autre, pour un nom inconnu).

Tables au singulier ; `app_user` car `user` est réservé par Postgres.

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
| `maylee-api` | 5 | appli web | Spring Web, Spring for Apache Kafka, Spring Data JPA, PostgreSQL Driver, Flyway Migration, Validation, Spring Boot Actuator, Spring Security | `maylee-common` ; `flyway-database-postgresql` si Initializr ne l'a pas mis |
| `worker-price-history` | 10 | appli sans web | Spring for Apache Kafka Streams | `maylee-common` ; `org.apache.kafka:kafka-streams` (version gérée par Spring Boot) |

## Mise en ligne de l'API (Railway)

- Adresse : `https://maylee-api.up.railway.app` (santé : `/actuator/health`), inscrite dans `front/src/environments/environment.prod.ts`.
- Un push sur `main` qui modifie `back/` redéploie l'API ; l'image est décrite dans `back/prod/`.
- Variables du service `maylee-api` : `RAILWAY_DOCKERFILE_PATH`, `KAFKA_ENABLED=false`, `JAVA_TOOL_OPTIONS`, `CORS_ALLOWED_ORIGINS=https://localhost,https://maylee.up.railway.app` (l'APK, l'appli web), `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `INVITATION_CODE` (vide : inscriptions fermées), `TOKEN_VALIDITY` (facultatif).

## Poste de travail (vérifié le 14/11/2026)

- **Tout lancer** (Docker, API, workers, front) : `launcher/Maylee.exe`, à compiler une fois avec `launcher/build.cmd`. Son bouton « Variables » change les valeurs de `back/.env` pour le lanceur seulement (gardées dans `launcher/settings.json`, non versionné).
- `docker compose up -d` dans `back/` : Kafka, Kafbat UI (http://localhost:8090) et Postgres (`localhost:5433`, base, utilisateur et mot de passe `maylee`). `stop` garde les topics, `down` supprime les conteneurs et leurs données.
- JDK 25 (compile pour Java 21), Maven 3.9.9, Docker 27.1 et Compose 2.29.
- Acquis du tuto `C:\Dev\tutos\kafka` : compose KRaft, topic déclaré, producer JSON avec callback. Pas encore fait : un listener. L'étape 1 est en partie une révision.
- Lancer un service : une configuration VS Code par service, ou en PowerShell `mvn -pl worker-fetcher spring-boot:run` après `mvn -q install` dans `back/` (sinon `maylee-common` est introuvable).
- Arrêt brutal (équivalent de `kill -9`) : Gestionnaire des tâches, ou `Stop-Process -Id <pid> -Force` (PID affiché au démarrage de Spring Boot). Ctrl+C fait un arrêt propre.
