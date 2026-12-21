package dz.campustravail.repository;

import dz.campustravail.model.University;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UniversityRepository extends JpaRepository<University, Long> {
    Optional<University> findByUser_EmailIgnoreCase(String email);
    Optional<University> findByCodeIgnoreCase(String code);
}
