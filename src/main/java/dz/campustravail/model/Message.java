package dz.campustravail.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Message échangé entre le diplômé et l'entreprise d'une même candidature. */
@Entity
@Table(name = "message", indexes = {
        @Index(name = "idx_message_conversation", columnList = "conversation_id, sent_at")
})
public class Message {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "conversation_id", nullable = false)
    private Conversation conversation;

    @Column(name = "sender_email", nullable = false, length = 180)
    private String senderEmail;

    @Column(nullable = false, columnDefinition = "text")
    private String body;

    @Column(name = "read_by_recipient", nullable = false)
    private boolean readByRecipient = false;

    @Column(name = "sent_at", nullable = false)
    private LocalDateTime sentAt = LocalDateTime.now();

    protected Message() { }

    public Message(Conversation conversation, String senderEmail, String body) {
        this.conversation = conversation;
        this.senderEmail = senderEmail;
        this.body = body;
    }

    public Long getId() { return id; }
    public Conversation getConversation() { return conversation; }
    public String getSenderEmail() { return senderEmail; }
    public String getBody() { return body; }
    public boolean isReadByRecipient() { return readByRecipient; }
    public LocalDateTime getSentAt() { return sentAt; }
    public void markRead() { this.readByRecipient = true; }
}
