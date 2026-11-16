package dz.campustravail.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Limite les tentatives de connexion (anti force brute) : après MAX_FAILURES échecs
 * pour un même couple adresse IP + e-mail, la connexion est refusée (429) pendant LOCK.
 * Le compteur est en mémoire : suffisant pour une instance unique ; à remplacer par
 * Redis ou un WAF si l'application est répliquée.
 */
public class LoginRateLimiter extends OncePerRequestFilter {
    static final int MAX_FAILURES = 5;
    static final Duration LOCK = Duration.ofMinutes(15);
    private record State(int failures, Instant first) {}
    private final ConcurrentHashMap<String, State> attempts = new ConcurrentHashMap<>();

    static String key(HttpServletRequest req) {
        String email = String.valueOf(req.getParameter("email")).trim().toLowerCase(Locale.ROOT);
        return req.getRemoteAddr() + "|" + (email.length() > 200 ? email.substring(0, 200) : email);
    }

    @Override protected boolean shouldNotFilter(HttpServletRequest req) {
        return !(req.getMethod().equals("POST") && req.getRequestURI().equals("/api/auth/login"));
    }

    @Override protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String k = key(req);
        State s = attempts.get(k);
        Instant now = Instant.now();
        if (s != null && s.first().plus(LOCK).isBefore(now)) { attempts.remove(k); s = null; }
        if (s != null && s.failures() >= MAX_FAILURES) {
            res.setStatus(429);
            res.setHeader("Retry-After", String.valueOf(LOCK.toSeconds()));
            res.setContentType("application/json");
            res.getWriter().write("{\"error\":\"Trop de tentatives. Réessayez dans quelques minutes.\"}");
            return;
        }
        chain.doFilter(req, res);
        if (res.getStatus() == 401) {
            attempts.merge(k, new State(1, now), (o, n) -> new State(o.failures() + 1, o.first()));
        } else if (res.getStatus() < 400) {
            attempts.remove(k);
        }
        if (attempts.size() > 10_000) attempts.entrySet().removeIf(e -> e.getValue().first().plus(LOCK).isBefore(now));
    }
}
