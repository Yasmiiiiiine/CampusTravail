package dz.campustravail.controller;

import dz.campustravail.dto.AuthDtos.*;
import dz.campustravail.model.UserRole;
import dz.campustravail.repository.UniversityRepository;
import dz.campustravail.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {
    private final AuthService authService;
    private final UniversityRepository universities;

    public AuthController(AuthService authService, UniversityRepository universities) {
        this.authService = authService;
        this.universities = universities;
    }

    @GetMapping("/api/auth/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("token", token.getToken());
    }

    @PostMapping("/api/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegisterResponse register(@Valid @RequestBody RegisterRequest r) {
        return authService.register(r);
    }

    @GetMapping({"/api/auth/me", "/api/users/me"})
    public CurrentUser me(Authentication auth) {
        return new CurrentUser(
                auth.getName(),
                UserRole.valueOf(auth.getAuthorities().iterator().next().getAuthority().substring(5))
        );
    }

    @PostMapping("/api/users/me/deactivate")
    public Map<String, Boolean> deactivate(Authentication auth, HttpServletRequest req) {
        authService.deactivateOwnAccount(auth.getName());
        var session = req.getSession(false);
        if (session != null) session.invalidate();
        return Map.of("ok", true);
    }

    @PostMapping("/api/auth/logout")
    public Map<String, Boolean> logout() {
        return Map.of("ok", true);
    }

    @GetMapping("/api/universities")
    public List<UniversityPublicView> listUniversities() {
        return universities.findAll().stream()
                .map(u -> new UniversityPublicView(u.getId(), u.getName(), u.getCity(), u.getCode()))
                .toList();
    }
}
