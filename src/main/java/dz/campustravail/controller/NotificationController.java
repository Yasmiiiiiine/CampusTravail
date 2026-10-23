package dz.campustravail.controller;

import dz.campustravail.service.NotificationService;
import java.util.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/student/notifications") public class NotificationController {
    private final NotificationService service; public NotificationController(NotificationService s){service=s;}
    @GetMapping public List<Map<String,Object>> mine(Authentication a){return service.mine(a.getName());}
    @PostMapping("/{id}/read") public Map<String,Boolean> read(@PathVariable Long id,Authentication a){service.markRead(a.getName(),id);return Map.of("ok",true);}
}
