package dz.campustravail.repository;
import dz.campustravail.model.Interview;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface InterviewRepository extends JpaRepository<Interview,Long> {
    Optional<Interview> findByApplication_Id(Long applicationId);
    List<Interview> findByApplication_Student_User_EmailIgnoreCaseOrderByMeetingAtAsc(String email);
    List<Interview> findByApplication_JobOffer_Company_User_EmailIgnoreCaseOrderByMeetingAtAsc(String email);
}
