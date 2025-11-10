package br.pucgoias.sistemasdistribuidos.tweet_api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import static org.springframework.security.config.Customizer.withDefaults;

/**
 * Classe de configuração principal do Spring Security.
 * Habilita a segurança web e define o "Firewall" da aplicação,
 * determinando quais endpoints são públicos e quais são protegidos.
 *
 * @author Luan Passarinho
 * @version 1.0
 */
@Configuration 
@EnableWebSecurity 
public class SecurityConfig {

    /**
     * Define o Bean do PasswordEncoder (BCrypt).
     * Este Bean será usado pelo UserDetailsServiceImpl para verificar senhas
     * e pelo AppUserController para hashear novas senhas.
     *
     * @return Uma instância de BCryptPasswordEncoder.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Define o "Firewall" da aplicação.
     * Este método configura todas as regras de autorização HTTP.
     *
     * @param http O objeto HttpSecurity a ser configurado.
     * @return O SecurityFilterChain construído.
     * @throws Exception Se ocorrer um erro na configuração.
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        
        // 1. Desabilita o CSRF (Cross-Site Request Forgery)
        // Essencial para APIs REST e para permitir o H2-Console.
        http.csrf(csrf -> csrf.disable());

        // 2. Permite que o H2-Console seja exibido em "frames" no navegador.
        http.headers(headers -> headers.frameOptions(frameOptions -> frameOptions.sameOrigin()));

        // 3. Define as regras de autorização
        http.authorizeHttpRequests(authz ->
            authz
                // Permite acesso PÚBLICO ao H2-Console
                .requestMatchers("/h2-console/**").permitAll() 
                
                // Permite acesso PÚBLICO ao frontend (HTML, CSS, JS)
                .requestMatchers("/", "/index.html", "/tweets.html", "/style.css", "/users.js", "/tweets.js").permitAll()
                
                // Permite CADASTRAR um usuário (RF01) publicamente
                .requestMatchers(HttpMethod.POST, "/api/v1/users").permitAll()

                // Regra do ADMIN: SÓ ADMIN pode deletar usuários (RF05)
                .requestMatchers(HttpMethod.DELETE, "/api/v1/users/**").hasRole("ADMIN")

                // Todo o resto (listar usuários, criar tweets, etc.) exige login
                .anyRequest().authenticated()
        );

        // 4. Habilita o "HTTP Basic Authentication"
        http.httpBasic(withDefaults());

        return http.build();
    }
}