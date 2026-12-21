package dz.campustravail.repository;

import dz.campustravail.model.Student;
import dz.campustravail.model.Availability;
import dz.campustravail.model.VerificationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUser_EmailIgnoreCase(String email);
    List<Student> findByUniversity_User_EmailIgnoreCase(String email);
    List<Student> findByUniversity_User_EmailIgnoreCaseAndVerificationStatus(String email, VerificationStatus status);
    Optional<Student> findByVerificationProofCode(String proofCode);
    Optional<Student> findByMatriculeIgnoreCase(String matricule);
    boolean existsByMatriculeIgnoreCase(String matricule);
    long countByVerificationStatus(VerificationStatus status);

    /** Les filtres sont paramétrés et le candidat recruté ou masqué ne ressort jamais. */
    @Query("select s from Student s join fetch s.profile p " +
           "where p.visible = true and p.availability = :availability " +
           "and (:specialty is null or lower(s.specialty) like lower(concat('%', :specialty, '%'))) " +
           "and (:skills is null or lower(p.skills) like lower(concat('%', :skills, '%'))) " +
           "and (:level is null or lower(s.studyLevel) like lower(concat('%', :level, '%'))) " +
           "and (:city is null or lower(p.city) like lower(concat('%', :city, '%'))) " +
           "order by s.lastName, s.firstName")
    List<Student> searchAvailable(@Param("availability") Availability availability, @Param("specialty") String specialty, @Param("skills") String skills,
                                  @Param("level") String level, @Param("city") String city);
}
