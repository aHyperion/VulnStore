package com.vulnstore.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // VULN A02: CSRF desactivado sin justificación (común en APIs, pero aquí sin comentario)
            .csrf(csrf -> csrf.disable())
            // VULN A02: CORS permisivo — acepta cualquier origen
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Endpoints públicos
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/products/**").permitAll()
                // Demo de vulnerabilidades — accesibles sin auth para la demostración
                .requestMatchers("/api/demo/sqli/**").permitAll()
                .requestMatchers("/api/demo/misconfig/**").permitAll()
                .requestMatchers("/api/demo/crypto/**").permitAll()
                .requestMatchers("/api/demo/cmdi/**").permitAll()
                // Toggle de configuración — público para la demo
                .requestMatchers("/api/vuln-config/**").permitAll()
                // VULN A02: Actuator completamente expuesto
                .requestMatchers("/actuator/**").permitAll()
                // Endpoints de admin
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // IDOR y XSS requieren token (el fallo es que no comprueban propiedad)
                .requestMatchers("/api/demo/idor/**").authenticated()
                .requestMatchers("/api/demo/xss/**").authenticated()
                // El resto requiere autenticación
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        // VULN A02: CORS permite cualquier origen, cabecera y método
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
