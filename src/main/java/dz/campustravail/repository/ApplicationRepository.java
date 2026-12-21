package dz.campustravail.repository;

import dz.campustravail.model.Application;
import dz.campustravail.model.ApplicationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudent_User_EmailIgnoreCaseOrderByUpdatedAtDesc(String email);
    List<Application> findByJobOffer_Company_User_EmailIgnoreCaseOrderByUpdatedAtDesc(String email);
    Optional<Application> findByIdAndJobOffer_Company_User_EmailIgnoreCase(Long id, String email);
    boolean existsByStudent_IdAndJobOffer_Id(Long studentId, Long offerId);
    long countByStudent_IdAndStatusIn(Long studentId, java.util.Collection<ApplicationStatus> statuses);
    List<Application> findByStudent_IdAndIdNotAndStatusIn(Long studentId,Long excludedId,java.util.Collection<ApplicationStatus> statuses);
    boolean existsByStudent_IdAndJobOffer_Company_User_EmailIgnoreCase(Long studentId, String companyEmail);
    long countByStatus(ApplicationStatus status);
    long countByJobOffer_Company_User_EmailIgnoreCase(String companyEmail);
    long countByJobOffer_Company_User_EmailIgnoreCaseAndStatus(String companyEmail, ApplicationStatus status);
}
