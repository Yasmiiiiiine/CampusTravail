package dz.campustravail.repository;

import dz.campustravail.model.ContractType;
import dz.campustravail.model.JobOffer;
import dz.campustravail.model.OfferStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JobOfferRepository extends JpaRepository<JobOffer, Long> {
    List<JobOffer> findByStatusOrderByPublishedAtDesc(OfferStatus status);
    List<JobOffer> findByCompany_User_EmailIgnoreCaseOrderByPublishedAtDesc(String email);
    Optional<JobOffer> findByIdAndCompany_User_EmailIgnoreCase(Long id, String email);
    long countByStatus(OfferStatus status);
    long countByCompany_User_EmailIgnoreCase(String email);
    long countByCompany_User_EmailIgnoreCaseAndStatus(String email, OfferStatus status);

    @Query("select o from JobOffer o join fetch o.company c " +
           "where o.status = :status " +
           "and (:q is null or lower(o.title) like lower(concat('%', :q, '%')) " +
           "     or lower(o.description) like lower(concat('%', :q, '%')) " +
           "     or lower(o.requiredSkills) like lower(concat('%', :q, '%')) " +
           "     or lower(c.name) like lower(concat('%', :q, '%'))) " +
           "and (:city is null or lower(o.city) = lower(:city)) " +
           "and (:specialty is null or lower(o.requiredSpecialty) like lower(concat('%', :specialty, '%'))) " +
           "and (:level is null or lower(o.requiredLevel) like lower(concat('%', :level, '%'))) " +
           "and (:contractType is null or o.contractType = :contractType)")
    Page<JobOffer> searchOpen(@Param("status") OfferStatus status,
                              @Param("q") String q,
                              @Param("city") String city,
                              @Param("specialty") String specialty,
                              @Param("level") String level,
                              @Param("contractType") ContractType contractType,
                              Pageable pageable);
}
