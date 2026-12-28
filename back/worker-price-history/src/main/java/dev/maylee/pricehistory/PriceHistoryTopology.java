package dev.maylee.pricehistory;

import dev.maylee.common.events.price.PriceStats;
import dev.maylee.common.events.promo.PromosExtracted;
import dev.maylee.common.kafka.Topics;
import dev.maylee.common.product.ProductKeys;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.common.utils.Bytes;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.Grouped;
import org.apache.kafka.streams.kstream.KStream;
import org.apache.kafka.streams.kstream.Materialized;
import org.apache.kafka.streams.kstream.Produced;
import org.apache.kafka.streams.state.KeyValueStore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.support.serializer.JacksonJsonSerde;
import tools.jackson.databind.json.JsonMapper;

/**
 * recipes.promos.items (clé weekId) → une promo par produit (clé produit) → statistiques par produit
 * → recipes.prices.history. Kafka Streams lance et fait tourner ce pipeline ; Spring ne fait que le démarrer.
 */
@Configuration
class PriceHistoryTopology {

    private static final Logger log = LoggerFactory.getLogger(PriceHistoryTopology.class);

    @Bean
    NewTopic pricesHistoryTopic(@Value("${maylee.kafka.topic-partitions}") int partitions,
                                @Value("${maylee.kafka.topic-replicas}") int replicas) {
        return TopicBuilder.name(Topics.PRICES_HISTORY)
                .partitions(partitions)
                .replicas(replicas)
                .config(TopicConfig.CLEANUP_POLICY_CONFIG, TopicConfig.CLEANUP_POLICY_COMPACT)
                .build();
    }

    @Bean
    KStream<String, PriceStats> priceHistory(StreamsBuilder builder, JsonMapper jsonMapper) {
        // Serde = comment transformer un objet en octets et inversement. Kafka Streams en a besoin
        // à chaque fois qu'un message passe par Kafka : lecture, repartition, sauvegarde de l'état, sortie.
        // JSON sans en-tête de type, comme le reste du contrat.
        var promosSerde = new JacksonJsonSerde<PromosExtracted>(PromosExtracted.class, jsonMapper).noTypeInfo().ignoreTypeHeaders();
        var pointSerde = new JacksonJsonSerde<PricePoint>(PricePoint.class, jsonMapper).noTypeInfo().ignoreTypeHeaders();
        var statsSerde = new JacksonJsonSerde<PriceStats>(PriceStats.class, jsonMapper).noTypeInfo().ignoreTypeHeaders();

        KStream<String, PriceStats> stats = builder
                // 0. Lire : un message = les promos d'une semaine, clé = la semaine.
                //    S48 → [Courgettes 1,29 €, Poulet 5,99 €]
                .stream(Topics.PROMOS_ITEMS, Consumed.with(Serdes.String(), promosSerde))

                // 1. Découper : un message par promo, qui garde sa semaine. La clé ne change pas encore.
                //    S48 → (S48, Courgettes 1,29 €)    S48 → (S48, Poulet 5,99 €)
                .flatMapValues(promos -> promos.items().stream()
                        .map(item -> new PricePoint(promos.weekId(), item))
                        .toList())

                // 2. Changer la clé : la semaine devient le produit, pour pouvoir regrouper par produit.
                //    courgettes → (S48, 1,29 €)    poulet → (S48, 5,99 €)
                .selectKey((weekId, point) -> ProductKeys.normalize(point.item().name()))

                // 3. Regrouper par produit. Comme la clé a changé, Kafka Streams réécrit les messages dans
                //    le topic interne « price-history-by-product-repartition » : ainsi toutes les promos
                //    d'un même produit arrivent dans la même partition, donc au même endroit.
                .groupByKey(Grouped.with("by-product", Serdes.String(), pointSerde))

                // 4. Tenir une fiche par produit : pour chaque promo, on reprend la fiche actuelle du produit
                //    (vide la première fois) et PriceStatsCalculator.add renvoie la fiche mise à jour.
                //    courgettes : {min 0,99, dernier 0,99 (S47)} + (S48, 1,29) → {min 0,99, dernier 1,29 (S48)}
                //    Les fiches vivent sur le disque du worker (store « price-stats ») et sont copiées dans
                //    le topic interne « price-history-price-stats-changelog » : au redémarrage, rien n'est perdu.
                .aggregate(PriceStatsCalculator::empty, PriceStatsCalculator::add,
                        Materialized.<String, PriceStats, KeyValueStore<Bytes, byte[]>>as("price-stats")
                                .withKeySerde(Serdes.String())
                                .withValueSerde(statsSerde))

                // 5. Repasser en flux : chaque fiche modifiée devient un message (clé = produit).
                .toStream();

        stats.peek((product, value) -> log.info("{} : min {}, dernier {} ({}), {} semaine(s)",
                product, value.minPrice(), value.lastPrice(), value.lastWeek(), value.weeks().size()));

        // 6. Publier : recipes.prices.history est compacté, Kafka n'y garde que la dernière fiche de chaque produit.
        stats.to(Topics.PRICES_HISTORY, Produced.with(Serdes.String(), statsSerde));
        return stats;
    }
}
