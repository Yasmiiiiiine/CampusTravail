package dz.campustravail.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.web.cors.*;

/** Sécurité session, CSRF actif et mot de passe haché avec BCrypt. */
@Configuration @EnableMethodSecurity
public class SecurityConfig {
    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
    @Bean SecurityFilterChain filterChain(HttpSecurity http, ObjectMapper mapper) throws Exception {
        http.cors(c -> {}).csrf(c -> c.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse()))
            .exceptionHandling(e -> e.authenticationEntryPoint((req,res,ex) -> {
                if (req.getRequestURI().startsWith("/api/")) res.sendError(401);
                else res.sendRedirect("/login.html");
            }))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/", "/login.html", "/*.html", "/css/**", "/js/**", "/img/**", "/favicon.ico", "/site.webmanifest", "/style.css", "/app.js", "/api/auth/csrf", "/api/auth/login", "/api/offers/**", "/error").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/university/**").hasRole("UNIVERSITY")
                .requestMatchers("/api/company/**").hasRole("COMPANY")
                .requestMatchers("/api/student/**").hasRole("STUDENT")
                .requestMatchers("/api/students/**").hasAnyRole("COMPANY", "ADMIN")
                .anyRequest().authenticated())
            .formLogin(f -> f.loginPage("/login.html").loginProcessingUrl("/api/auth/login").usernameParameter("email").passwordParameter("password")
                .successHandler((req,res,auth) -> { res.setContentType(MediaType.APPLICATION_JSON_VALUE); mapper.writeValue(res.getOutputStream(), Map.of("ok",true)); })
                .failureHandler((req,res,ex) -> { res.setStatus(401); res.setContentType(MediaType.APPLICATION_JSON_VALUE); mapper.writeValue(res.getOutputStream(), Map.of("error","Identifiants incorrects")); }))
            .logout(l -> l.logoutUrl("/api/auth/logout").logoutSuccessHandler((req,res,auth) -> { res.setContentType(MediaType.APPLICATION_JSON_VALUE); mapper.writeValue(res.getOutputStream(), Map.of("ok",true)); }));
        return http.build();
    }
    @Bean CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.allowed-origin:http://localhost:8080}") String origin) {
        var c = new CorsConfiguration(); c.setAllowedOrigins(java.util.List.of(origin));
        c.setAllowedMethods(java.util.List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
        c.setAllowedHeaders(java.util.List.of("Content-Type","X-XSRF-TOKEN")); c.setAllowCredentials(true);
        var source = new UrlBasedCorsConfigurationSource(); source.registerCorsConfiguration("/api/**", c); return source;
    }
}
