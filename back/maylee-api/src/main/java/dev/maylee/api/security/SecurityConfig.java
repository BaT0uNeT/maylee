package dev.maylee.api.security;

import dev.maylee.api.authentication.AuthService;
import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * La requête a-t-elle le droit de passer ?
 *
 * Assemble la sécurité (CORS, puis {@link TokenFilter}, puis règles d'accès), un peu comme un guard Angular.
 * Tout demande un utilisateur connecté, sauf la connexion, l'inscription et l'état de santé ; sinon : 401.
 * {@code /api/admin/**} est réservé aux comptes admin ; sinon : 403.
 */
@Configuration
class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, AuthService service) throws Exception {
        return http
                // Règles de CorsConfig
                .cors(Customizer.withDefaults())
                // Le CSRF profite des cookies envoyés tout seuls par le navigateur ; ici le jeton passe par un en-tête
                .csrf(AbstractHttpConfigurer::disable)
                // Rien en mémoire : le jeton est revérifié à chaque requête, redémarrer l'API ne déconnecte personne
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(requests -> requests
                        // Sans cette ligne, une erreur 500 serait renvoyée en 401
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers("/api/auth/login", "/api/auth/register", "/actuator/health").permitAll()
                        .requestMatchers("/api/admin/**").hasAuthority(Roles.ADMIN)
                        .anyRequest().authenticated())
                // Pas d'utilisateur : 401 (Spring répondrait 403 par défaut)
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                // Pas un @Bean : Spring Boot l'exécuterait une 2e fois, hors de cette chaîne
                .addFilterBefore(new TokenFilter(service), UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    // Hache les mots de passe ; lent exprès, pour rendre les essais en masse très coûteux si la base fuitait
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
