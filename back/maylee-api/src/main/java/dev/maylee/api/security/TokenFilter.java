package dev.maylee.api.security;

import dev.maylee.api.authentication.AuthService;
import dev.maylee.api.authentication.CurrentUser;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Qui fait la requête ?
 *
 * Exécuté à chaque requête, avant les controllers (comme un intercepteur Angular, côté serveur) :
 * - lit le jeton dans l'en-tête {@code Authorization: Bearer <jeton>} ;
 * - demande à {@link AuthService} à qui il appartient ;
 * - note l'utilisateur pour la durée de la requête.
 *
 * Ne refuse jamais personne : sans jeton valable, la requête continue sans utilisateur, ce qui permet de se connecter.
 * C'est {@link SecurityConfig} qui refuse ensuite.
 */
class TokenFilter extends OncePerRequestFilter {

    private static final String PREFIX = "Bearer ";

    private final AuthService service;

    TokenFilter(AuthService service) {
        this.service = service;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith(PREFIX)) {
            String token = header.substring(PREFIX.length());
            service.findUser(token).ifPresent(user -> authenticate(user, token));
        }
        // Passe la requête à la suite, avec ou sans utilisateur
        chain.doFilter(request, response);
    }

    // Un controller le récupère ensuite avec @AuthenticationPrincipal CurrentUser
    private static void authenticate(CurrentUser user, String token) {
        List<GrantedAuthority> authorities = user.admin()
                ? AuthorityUtils.createAuthorityList(Roles.ADMIN)
                : AuthorityUtils.NO_AUTHORITIES;
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user, token, authorities));
        SecurityContextHolder.setContext(context);
    }
}
