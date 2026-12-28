package dev.maylee.api.authentication;

import dev.maylee.api.authentication.dto.AuthResponse;
import dev.maylee.api.authentication.dto.LoginRequest;
import dev.maylee.api.authentication.dto.RegisterRequest;
import dev.maylee.api.users.UserEntity;
import dev.maylee.api.users.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.keygen.Base64StringKeyGenerator;
import org.springframework.security.crypto.keygen.StringKeyGenerator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class AuthService {

    private final UserRepository users;
    private final SessionRepository sessions;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher events;
    private final String invitationCode;
    private final Duration tokenValidity;
    // 32 octets aléatoires, sans caractère spécial pour un en-tête HTTP
    private final StringKeyGenerator tokens = new Base64StringKeyGenerator(Base64.getUrlEncoder().withoutPadding(), 32);

    AuthService(UserRepository users, SessionRepository sessions, PasswordEncoder passwordEncoder,
            ApplicationEventPublisher events, @Value("${maylee.auth.invitation-code}") String invitationCode,
            @Value("${maylee.auth.token-validity}") Duration tokenValidity) {
        this.users = users;
        this.sessions = sessions;
        this.passwordEncoder = passwordEncoder;
        this.events = events;
        this.invitationCode = invitationCode;
        this.tokenValidity = tokenValidity;
    }

    AuthResponse register(RegisterRequest request) {
        // Sans code configuré, personne ne peut s'inscrire
        if (invitationCode.isBlank() || !invitationCode.equals(request.invitationCode())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Code d'invitation incorrect");
        }
        String username = request.username().strip();
        if (users.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet identifiant est déjà pris");
        }
        UserEntity user = users.save(new UserEntity(username, passwordEncoder.encode(request.password())));
        events.publishEvent(new UserRegistered(user.getId()));
        return openSession(user);
    }

    // Même réponse que l'identifiant existe ou non
    AuthResponse login(LoginRequest request) {
        return users.findByUsernameIgnoreCase(request.username().strip())
                .filter(user -> passwordEncoder.matches(request.password(), user.getPasswordHash()))
                .map(this::openSession)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Identifiant ou mot de passe incorrect"));
    }

    void logout(String token) {
        sessions.deleteById(hash(token));
    }

    @Transactional(readOnly = true)
    public Optional<CurrentUser> findUser(String token) {
        return sessions.findUser(hash(token), Instant.now().minus(tokenValidity));
    }

    private AuthResponse openSession(UserEntity user) {
        String token = tokens.generateKey();
        sessions.save(new SessionEntity(hash(token), user));
        return new AuthResponse(token, user.getUsername());
    }

    // SHA-256 suffit : le jeton est aléatoire et long, contrairement à un mot de passe
    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
