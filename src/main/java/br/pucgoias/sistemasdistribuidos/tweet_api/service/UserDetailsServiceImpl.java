package br.pucgoias.sistemasdistribuidos.tweet_api.service;

import br.pucgoias.sistemasdistribuidos.tweet_api.model.AppUser;
import br.pucgoias.sistemasdistribuidos.tweet_api.repository.AppUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

/**
 * Esta classe é a "ponte" entre o Spring Security e o nosso banco de dados.
 * Ela implementa UserDetailsService para que o Spring saiba como carregar
 * os dados de um usuário (pelo username) durante o processo de login.
 *
 * @author Luan Passarinho
 * @version 1.0
 */
@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private AppUserRepository appUserRepository;

    /**
     * Este é o método que o Spring Security chama quando tentamos fazer login.
     * Ele busca o usuário pelo ID, converte suas 'Roles' e o retorna
     * em um formato que o Spring Security entende.
     *
     * @param username O nome de usuário (userId) digitado no login.
     * @return Um objeto UserDetails (do Spring) que o Spring usa para verificação.
     * @throws UsernameNotFoundException Se o usuário não for encontrado no banco.
     */
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        
        // 1. Busca o usuário no nosso AppUserRepository
        AppUser appUser = appUserRepository.findById(username)
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado: " + username));

        // 2. Converte nossa Role (ADMIN/USER) em algo que o Spring entende (GrantedAuthority)
        // O prefixo "ROLE_" é OBRIGATÓRIO por convenção do Spring Security.
        GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + appUser.getRole().name());

        // 3. Retorna um usuário "do Spring" (org.springframework.security.core.userdetails.User)
        // Este objeto contém o username, a SENHA HASHED e as permissões.
        return new User(
            appUser.getUserId(),
            appUser.getPassword(),
            Collections.singleton(authority)
        );
    }
}