package dev.maylee.api.authentication;

import java.util.UUID;

/**
 * L'utilisateur connecté, reçu dans un controller par {@code @AuthenticationPrincipal CurrentUser user}.
 */
public record CurrentUser(UUID id, String username, boolean admin) {
}
