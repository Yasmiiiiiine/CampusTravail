package dz.campustravail.service;

import dz.campustravail.model.*;
import dz.campustravail.repository.*;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Messagerie encadrée : uniquement entre le diplômé et l'entreprise d'une candidature existante. */
@Service
public class MessagingService {
    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final ApplicationRepository applications;
    private final NotificationService notifications;

    public MessagingService(ConversationRepository conversations, MessageRepository messages,
                            ApplicationRepository applications, NotificationService notifications) {
        this.conversations = conversations;
        this.messages = messages;
        this.applications = applications;
        this.notifications = notifications;
    }

    public record ConversationView(Long id, Long applicationId, String offerTitle, String otherParty, LocalDateTime createdAt) { }
    public record MessageView(Long id, String senderEmail, String body, boolean readByRecipient, LocalDateTime sentAt) { }

    @Transactional(readOnly = true)
    public List<ConversationView> listMine(String email) {
        return conversations.findForUser(email).stream()
                .map(c -> view(c, email))
                .toList();
    }

    @Transactional
    public ConversationView openForApplication(String email, Long applicationId) {
        Application a = applications.findById(applicationId).orElseThrow();
        if (!isParticipant(a, email)) {
            throw new AccessDeniedException("Vous ne participez pas à cette candidature.");
        }
        if (a.getStatus() == ApplicationStatus.DRAFT) {
            throw new IllegalArgumentException("Impossible d’ouvrir une conversation sur un brouillon.");
        }
        Conversation c = conversations.findByApplication_Id(applicationId)
                .orElseGet(() -> conversations.save(new Conversation(a)));
        return view(c, email);
    }

    @Transactional
    public List<MessageView> getMessages(String email, Long conversationId) {
        Conversation c = conversations.findById(conversationId).orElseThrow();
        Application a = c.getApplication();
        if (!isParticipant(a, email)) {
            throw new AccessDeniedException("Accès refusé à cette conversation.");
        }
        List<Message> list = messages.findByConversation_IdOrderBySentAtAsc(conversationId);
        for (Message m : list) {
            if (!m.getSenderEmail().equalsIgnoreCase(email) && !m.isReadByRecipient()) {
                m.markRead();
            }
        }
        return list.stream().map(m -> new MessageView(m.getId(), m.getSenderEmail(), m.getBody(), m.isReadByRecipient(), m.getSentAt())).toList();
    }

    @Transactional
    public MessageView sendMessage(String email, Long conversationId, String body) {
        if (body == null || body.isBlank()) {
            throw new IllegalArgumentException("Le message ne peut pas être vide.");
        }
        Conversation c = conversations.findById(conversationId).orElseThrow();
        Application a = c.getApplication();
        if (!isParticipant(a, email)) {
            throw new AccessDeniedException("Accès refusé à cette conversation.");
        }
        Message m = messages.save(new Message(c, email, body.trim()));
        String recipient = a.getStudent().getUser().getEmail().equalsIgnoreCase(email)
                ? a.getJobOffer().getCompany().getUser().getEmail()
                : a.getStudent().getUser().getEmail();
        notifications.send(recipient, "Nouveau message concernant l’offre : " + a.getJobOffer().getTitle() + ".");
        return new MessageView(m.getId(), m.getSenderEmail(), m.getBody(), m.isReadByRecipient(), m.getSentAt());
    }

    private static boolean isParticipant(Application a, String email) {
        return a.getStudent().getUser().getEmail().equalsIgnoreCase(email)
                || a.getJobOffer().getCompany().getUser().getEmail().equalsIgnoreCase(email);
    }

    private static ConversationView view(Conversation c, String viewerEmail) {
        Application a = c.getApplication();
        boolean isStudent = a.getStudent().getUser().getEmail().equalsIgnoreCase(viewerEmail);
        String other = isStudent
                ? a.getJobOffer().getCompany().getName()
                : a.getStudent().getFirstName() + " " + a.getStudent().getLastName().substring(0, 1) + ".";
        return new ConversationView(c.getId(), a.getId(), a.getJobOffer().getTitle(), other, c.getCreatedAt());
    }
}
