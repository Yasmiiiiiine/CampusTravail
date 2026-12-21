package dz.campustravail.service;

import dz.campustravail.model.Notification;
import dz.campustravail.repository.*;
import java.util.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
    private final NotificationRepository notifications;
    private final AppUserRepository users;

    public NotificationService(NotificationRepository n, AppUserRepository u) {
        notifications = n;
        users = u;
    }

    public void send(String email, String message) {
        users.findByEmailIgnoreCase(email).ifPresent(u -> notifications.save(new Notification(u, message)));
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> mine(String email) {
        return notifications.findByUser_EmailIgnoreCaseOrderByCreatedAtDesc(email).stream()
                .map(n -> Map.<String, Object>of(
                        "id", n.getId(),
                        "message", n.getMessage(),
                        "read", n.isRead(),
                        "createdAt", n.getCreatedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(String email) {
        return notifications.countByUser_EmailIgnoreCaseAndReadFalse(email);
    }

    @Transactional
    public void markRead(String email, Long id) {
        var n = notifications.findByIdAndUser_EmailIgnoreCase(id, email)
                .orElseThrow(() -> new AccessDeniedException("Notification introuvable ou non autorisée"));
        n.markRead();
    }

    @Transactional
    public int markAllRead(String email) {
        int count = 0;
        for (Notification n : notifications.findByUser_EmailIgnoreCaseOrderByCreatedAtDesc(email)) {
            if (!n.isRead()) {
                n.markRead();
                count++;
            }
        }
        return count;
    }
}
