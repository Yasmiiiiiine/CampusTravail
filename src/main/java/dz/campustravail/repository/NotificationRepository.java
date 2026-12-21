package dz.campustravail.repository;
import dz.campustravail.model.Notification;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface NotificationRepository extends JpaRepository<Notification,Long> {
    List<Notification> findByUser_EmailIgnoreCaseOrderByCreatedAtDesc(String email);
    Optional<Notification> findByIdAndUser_EmailIgnoreCase(Long id,String email);
    long countByUser_EmailIgnoreCaseAndReadFalse(String email);
}
