package com.hyperniche.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final SupabaseJwtAuthFilter jwtAuthFilter;

    public SecurityConfig(SupabaseJwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Public endpoints
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**",
                                "/actuator/health",
                                "/actuator/info")
                        .permitAll()
                        // Public browse APIs
                        .requestMatchers(HttpMethod.GET, "/api/v1/creators", "/api/v1/creators/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/campaigns", "/api/v1/campaigns/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/managed-growth/plans").permitAll()
                        // Safety moderation check endpoint
                        .requestMatchers(HttpMethod.POST, "/api/v1/safety/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/instagram/callback", "/api/v1/instagram/webhooks").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/instagram/webhooks", "/api/v1/instagram/workflow-sync").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/users/sync").authenticated()
                        // Authenticated APIs
                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
