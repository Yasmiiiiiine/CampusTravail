package dz.campustravail.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;
import org.springframework.web.cors.*;

/** Sécurité session HttpOnly, CSRF actif, CORS multi-origines strict, anti force brute / anti-scraping et BCrypt. */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, ObjectMapper mapper) throws Exception {
        http.cors(c -> {})
            .addFilterBefore(new CorrelationIdFilter(), UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(new LoginRateLimiter(), UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(new SearchRateLimiter(), UsernamePasswordAuthenticationFilter.class)
            .headers(h -> h
                .contentSecurityPolicy(c -> c.policyDirectives("default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://cdn.jsdelivr.net; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"))
                .httpStrictTransportSecurity(x -> x.includeSubDomains(true).maxAgeInSeconds(63072000))
                .frameOptions(f -> f.deny())
                .contentTypeOptions(c -> {})
                .referrerPolicy(r -> r.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                .permissionsPolicyHeader(p -> p.policy("camera=(), microphone=(), geolocation=(), payment=()")))
            .sessionManagement(m -> m.sessionFixation(f -> f.changeSessionId()).maximumSessions(3))
            .csrf(c -> c.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse()))
            .exceptionHandling(e -> e.authenticationEntryPoint((req, res, ex) -> {
                if (req.getRequestURI().startsWith("/api/")) res.sendError(401);
                else res.sendRedirect("/login.html");
            }))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/", "/login.html", "/*.html", "/css/**", "/js/**", "/img/**", "/favicon.ico", "/site.webmanifest", "/style.css", "/app.js",
                        "/api/auth/csrf", "/api/auth/login", "/api/auth/register",
                        "/api/auth/password-reset/**", "/api/auth/verify-email",
                        "/api/universities", "/api/wilayas", "/api/verify/**", "/error").permitAll()
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/offers", "/api/offers/**", "/api/jobs", "/api/jobs/**").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/university/**").hasRole("UNIVERSITY")
                .requestMatchers("/api/company/**").hasRole("COMPANY")
                .requestMatchers("/api/student/**", "/api/graduates/**").hasRole("STUDENT")
                .requestMatchers("/api/students/**").hasAnyRole("COMPANY", "ADMIN")
                .anyRequest().authenticated())
            .formLogin(f -> f.loginPage("/login.html").loginProcessingUrl("/api/auth/login").usernameParameter("email").passwordParameter("password")
                .successHandler((req, res, auth) -> {
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    mapper.writeValue(res.getOutputStream(), Map.of("ok", true));
                })
                .failureHandler((req, res, ex) -> {
                    res.setStatus(401);
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    mapper.writeValue(res.getOutputStream(), Map.of("code", "INVALID_CREDENTIALS", "error", "Identifiants incorrects", "message", "Identifiants incorrects"));
                }))
            .logout(l -> l.logoutUrl("/api/auth/logout").logoutSuccessHandler((req, res, auth) -> {
                res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                mapper.writeValue(res.getOutputStream(), Map.of("ok", true));
            }));
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origin:https://campus-travail.vercel.app,http://localhost:8080}") String origins) {
        List<String> allowed = Arrays.stream(origins.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
        var c = new CorsConfiguration();
        c.setAllowedOrigins(allowed);
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        c.setAllowedHeaders(List.of("Content-Type", "X-XSRF-TOKEN", "X-Correlation-Id"));
        c.setExposedHeaders(List.of("X-Correlation-Id"));
        c.setAllowCredentials(true);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", c);
        return source;
    }
}
