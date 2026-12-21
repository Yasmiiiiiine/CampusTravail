package dz.campustravail.repository;

import dz.campustravail.model.Message;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByConversation_IdOrderBySentAtAsc(Long conversationId);
}
