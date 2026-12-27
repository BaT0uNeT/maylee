package dev.maylee.api.authentication.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// 72 : longueur maximale acceptée par BCrypt
public record RegisterRequest(
        @NotBlank @Size(max = 30) String username,
        @NotBlank @Size(min = 8, max = 72) String password,
        @NotBlank String invitationCode) {
}
