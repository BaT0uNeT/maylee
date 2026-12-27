package dev.maylee.api.authentication;

import dev.maylee.api.users.UserEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Un appareil connecté. Seule l'empreinte du jeton est enregistrée : lire la base ne permet pas de se connecter.
 */
@Entity
@Table(name = "user_session")
class SessionEntity {

    @Id
    private String tokenHash;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserEntity user;

    private Instant createdAt;

    protected SessionEntity() {
    }

    SessionEntity(String tokenHash, UserEntity user) {
        this.tokenHash = tokenHash;
        this.user = user;
        this.createdAt = Instant.now();
    }
}
