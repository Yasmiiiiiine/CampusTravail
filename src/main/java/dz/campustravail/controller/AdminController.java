package dz.campustravail.controller;

import dz.campustravail.dto.AuthDtos.AccountView;
import dz.campustravail.model.AppUser;
import dz.campustravail.repository.AppUserRepository;
import dz.campustravail.service.AuditService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/admin")
public class AdminController {
    private final AppUserRepository users; private final AuditService audit;
    public AdminController(AppUserRepository u,AuditService a){users=u;audit=a;}
    @GetMapping("/users") public List<AccountView> users(){return users.findAll().stream().map(u->new AccountView(u.getId(),u.getEmail(),u.getRole(),u.isActive())).toList();}
    @PatchMapping("/users/{id}/active") public AccountView active(@PathVariable Long id,@RequestParam boolean value,java.security.Principal p){AppUser u=users.findById(id).orElseThrow();u.setActive(value);audit.record(p.getName(),"SET_ACCOUNT_ACTIVE","AppUser",id,String.valueOf(value));return new AccountView(id,u.getEmail(),u.getRole(),u.isActive());}
}
