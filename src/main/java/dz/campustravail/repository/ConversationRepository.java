package dz.campustravail.repository;

import dz.campustravail.model.Conversation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    Optional<Conversation> findByApplication_Id(Long applicationId);

    @Query("select c from Conversation c " +
           "join fetch c.application a " +
           "join fetch a.student s " +
           "join fetch a.jobOffer o " +
           "join fetch o.company co " +
           "where lower(s.user.email) = lower(:email) or lower(co.user.email) = lower(:email) " +
           "order by c.createdAt desc")
    List<Conversation> findForUser(@Param("email") String email);
}
