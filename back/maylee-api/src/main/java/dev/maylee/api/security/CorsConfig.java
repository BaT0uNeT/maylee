package dev.maylee.api.security;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Quels sites peuvent appeler l'API ?
 *
 * Un navigateur bloque par défaut les appels d'un site vers une autre adresse ; cette classe liste ce qui est permis.
 * Elle ne concerne que les navigateurs et l'APK (curl l'ignore) : c'est le jeton qui protège les données.
 */
@Configuration
class CorsConfig {

    // Lu par Spring Security (nom du bean imposé) : le CORS passe avant la vérification du jeton
    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${maylee.cors.allowed-origins}") List<String> allowedOrigins) {
        CorsConfiguration cors = new CorsConfiguration();
        // Le front local et l'APK
        cors.setAllowedOrigins(allowedOrigins);
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE"));
        // Le jeton et le format JSON
        cors.setAllowedHeaders(List.of(HttpHeaders.AUTHORIZATION, HttpHeaders.CONTENT_TYPE));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cors);
        return source;
    }
}
