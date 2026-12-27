package dev.maylee.api.authentication;

import java.util.UUID;

/**
 * Un compte vient d'être créé. Les autres modules y réagissent, sans que l'inscription les connaisse.
 */
public record UserRegistered(UUID userId) {
}
