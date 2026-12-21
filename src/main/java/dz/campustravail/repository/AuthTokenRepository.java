package dz.campustravail.repository;

import dz.campustravail.model.AuthToken;
import dz.campustravail.model.AuthTokenType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuthTokenRepository extends JpaRepository<AuthToken, Long> {
    Optional<AuthToken> findByTokenHashAndTokenType(String tokenHash, AuthTokenType tokenType);
}
