package dz.campustravail.repository;

import dz.campustravail.model.StudentProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    Optional<StudentProfile> findByStudent_User_EmailIgnoreCase(String email);
}
