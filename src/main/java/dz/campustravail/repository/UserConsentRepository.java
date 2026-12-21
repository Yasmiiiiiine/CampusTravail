package dz.campustravail.repository;

import dz.campustravail.model.ConsentType;
import dz.campustravail.model.UserConsent;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserConsentRepository extends JpaRepository<UserConsent, Long> {
    List<UserConsent> findByUser_EmailIgnoreCase(String email);
    Optional<UserConsent> findByUser_EmailIgnoreCaseAndConsentType(String email, ConsentType consentType);
}
