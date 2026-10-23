package dz.campustravail.repository;

import dz.campustravail.model.JobOffer;
import dz.campustravail.model.OfferStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobOfferRepository extends JpaRepository<JobOffer, Long> {
    List<JobOffer> findByStatusOrderByPublishedAtDesc(OfferStatus status);
    List<JobOffer> findByCompany_User_EmailIgnoreCaseOrderByPublishedAtDesc(String email);
    Optional<JobOffer> findByIdAndCompany_User_EmailIgnoreCase(Long id, String email);
}
