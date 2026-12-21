package dz.campustravail.repository;

import dz.campustravail.model.Document;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByStudent_User_EmailIgnoreCaseOrderByCreatedAtDesc(String email);
    Optional<Document> findByIdAndStudent_User_EmailIgnoreCase(Long id, String email);
}
