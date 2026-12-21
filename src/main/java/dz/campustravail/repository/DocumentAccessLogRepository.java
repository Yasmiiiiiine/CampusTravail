package dz.campustravail.repository;

import dz.campustravail.model.DocumentAccessLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentAccessLogRepository extends JpaRepository<DocumentAccessLog, Long> {
    void deleteByDocument_Id(Long documentId);
}
