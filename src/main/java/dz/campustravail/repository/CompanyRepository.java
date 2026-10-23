package dz.campustravail.repository;

import dz.campustravail.model.Company;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    Optional<Company> findByUser_EmailIgnoreCase(String email);
}
