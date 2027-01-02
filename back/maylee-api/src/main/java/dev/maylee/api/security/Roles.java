package dev.maylee.api.security;

/**
 * Droits d'un compte : donnés par {@link TokenFilter}, exigés par {@link SecurityConfig}.
 */
final class Roles {

    static final String ADMIN = "ADMIN";

    private Roles() {
    }
}
