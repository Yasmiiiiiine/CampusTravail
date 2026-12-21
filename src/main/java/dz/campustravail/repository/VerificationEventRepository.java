package dz.campustravail.repository;

import dz.campustravail.model.VerificationEvent;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VerificationEventRepository extends JpaRepository<VerificationEvent, Long> {
    List<VerificationEvent> findByStudent_IdOrderByDecidedAtDesc(Long studentId);
}
