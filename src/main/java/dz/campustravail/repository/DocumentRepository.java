package dz.campustravail.repository;
import dz.campustravail.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
public interface DocumentRepository extends JpaRepository<Document,Long> { }
