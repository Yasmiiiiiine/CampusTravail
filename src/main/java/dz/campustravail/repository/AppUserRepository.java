package dz.campustravail.repository;

import dz.campustravail.model.AppUser;
import dz.campustravail.model.UserRole;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByEmailIgnoreCase(String email);
    long countByRole(UserRole role);
    long countByActiveTrue();
}
