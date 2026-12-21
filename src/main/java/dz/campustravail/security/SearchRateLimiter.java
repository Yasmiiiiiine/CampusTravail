package dz.campustravail.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Limitation de débit anti-scraping sur les routes de recherche et de vérification publique
 * (60 requêtes par minute et par adresse IP).
 */
public class SearchRateLimiter extends OncePerRequestFilter {
    static final int MAX_REQUESTS = 60;
    static final Duration WINDOW = Duration.ofMinutes(1);

    private record WindowState(int count, Instant start) { }
    private final ConcurrentHashMap<String, WindowState> buckets = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        if (!"GET".equalsIgnoreCase(req.getMethod())) return true;
        String uri = req.getRequestURI();
        return !(uri.equals("/api/students")
                || uri.startsWith("/api/jobs")
                || uri.startsWith("/api/offers")
                || uri.startsWith("/api/verify/"));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String ip = req.getRemoteAddr();
        Instant now = Instant.now();
        WindowState st = buckets.compute(ip, (k, existing) -> {
            if (existing == null || existing.start().plus(WINDOW).isBefore(now)) {
                return new WindowState(1, now);
            }
            return new WindowState(existing.count() + 1, existing.start());
        });
        if (st.count() > MAX_REQUESTS) {
            res.setStatus(429);
            res.setHeader("Retry-After", String.valueOf(WINDOW.toSeconds()));
            res.setContentType("application/json");
            res.getWriter().write("{\"code\":\"RATE_LIMITED\",\"error\":\"Trop de requêtes. Réessayez dans une minute.\",\"message\":\"Trop de requêtes. Réessayez dans une minute.\"}");
            return;
        }
        if (buckets.size() > 10_000) {
            buckets.entrySet().removeIf(e -> e.getValue().start().plus(WINDOW).isBefore(now));
        }
        chain.doFilter(req, res);
    }
}
