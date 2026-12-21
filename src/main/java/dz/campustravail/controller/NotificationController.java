package dz.campustravail.controller;

import dz.campustravail.service.NotificationService;
import java.util.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/** Notifications internes pour tous les rôles authentifiés (compatibilité /api/student/notifications incluse). */
@RestController
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService s) {
        service = s;
    }

    @GetMapping({"/api/notifications", "/api/student/notifications"})
    public List<Map<String, Object>> mine(Authentication a) {
        return service.mine(a.getName());
    }

    @GetMapping("/api/notifications/unread-count")
    public Map<String, Long> unreadCount(Authentication a) {
        return Map.of("unread", service.unreadCount(a.getName()));
    }

    @PostMapping({"/api/notifications/{id}/read", "/api/student/notifications/{id}/read"})
    public Map<String, Boolean> read(@PathVariable Long id, Authentication a) {
        service.markRead(a.getName(), id);
        return Map.of("ok", true);
    }

    @PatchMapping("/api/notifications/{id}/read")
    public Map<String, Boolean> readPatch(@PathVariable Long id, Authentication a) {
        service.markRead(a.getName(), id);
        return Map.of("ok", true);
    }

    @PostMapping("/api/notifications/read-all")
    public Map<String, Integer> readAll(Authentication a) {
        return Map.of("updated", service.markAllRead(a.getName()));
    }
}
