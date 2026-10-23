package dz.campustravail.controller;

import dz.campustravail.dto.AuthDtos.CurrentUser;
import dz.campustravail.model.UserRole;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/auth")
public class AuthController {
    @GetMapping("/csrf") public java.util.Map<String,String> csrf(CsrfToken token){return java.util.Map.of("token",token.getToken());}
    @GetMapping("/me") public CurrentUser me(Authentication auth){return new CurrentUser(auth.getName(),UserRole.valueOf(auth.getAuthorities().iterator().next().getAuthority().substring(5)));}
    @PostMapping("/logout") public java.util.Map<String,Boolean> logout(){return java.util.Map.of("ok",true);}
}
