package dz.campustravail.controller;

import dz.campustravail.service.MessagingService;
import dz.campustravail.service.MessagingService.ConversationView;
import dz.campustravail.service.MessagingService.MessageView;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/conversations")
public class MessagingController {
    private final MessagingService service;

    public MessagingController(MessagingService service) {
        this.service = service;
    }

    public record SendMessageRequest(@NotBlank @Size(max = 2000) String body) { }

    @GetMapping
    public List<ConversationView> mine(Authentication a) {
        return service.listMine(a.getName());
    }

    @PostMapping("/application/{applicationId}")
    public ConversationView open(@PathVariable Long applicationId, Authentication a) {
        return service.openForApplication(a.getName(), applicationId);
    }

    @GetMapping("/{id}/messages")
    public List<MessageView> messages(@PathVariable Long id, Authentication a) {
        return service.getMessages(a.getName(), id);
    }

    @PostMapping("/{id}/messages")
    public MessageView send(@PathVariable Long id, @Valid @RequestBody SendMessageRequest r, Authentication a) {
        return service.sendMessage(a.getName(), id, r.body());
    }
}
