package dev.maylee.api.authentication;

import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface SessionRepository extends JpaRepository<SessionEntity, String> {

    @Query("""
            select new dev.maylee.api.authentication.CurrentUser(u.id, u.username, u.admin)
            from SessionEntity s join s.user u
            where s.tokenHash = :tokenHash and s.createdAt > :createdAfter
            """)
    Optional<CurrentUser> findUser(String tokenHash, Instant createdAfter);
}
