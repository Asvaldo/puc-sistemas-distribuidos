package br.pucgoias.sistemasdistribuidos.tweet_api.controller;

import br.pucgoias.sistemasdistribuidos.tweet_api.model.AppUser;
import br.pucgoias.sistemasdistribuidos.tweet_api.repository.AppUserRepository;
import jakarta.validation.Valid; 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder; 


import java.util.List;

/**
 * Controller REST para gerenciar operações de CRUD para Usuários.
 * Expõe endpoints para /api/v1/users.
 * * @author Luan Passarinho
 * @version 1.0
 */
@RestController 
@RequestMapping("/api/v1/users") 
public class AppUserController {

    @Autowired 
    private AppUserRepository appUserRepository;

    @Autowired 
    private PasswordEncoder passwordEncoder;

    /**
     * RF02 - Lista todos os usuários cadastrados no sistema.
     * * @return Uma lista (List) de objetos User.
     */
    @GetMapping
    public List<AppUser> getAllUsers() {
        return appUserRepository.findAll();
    }

    /**
     * RF01 - Cadastra um novo usuário no sistema.
     * AGORA HASHEIA A SENHA ANTES DE SALVAR.
     */
    @PostMapping
    public AppUser createUser(@Valid @RequestBody AppUser appUser) {
        // Pega a senha ("123") e transforma em algo como
        // "$2a$10$..."
        String hashedPassword = passwordEncoder.encode(appUser.getPassword());
        appUser.setPassword(hashedPassword);
        // ------------------------

        return appUserRepository.save(appUser);
    }

    /**
     * RF03 - Consulta um usuário específico pelo seu ID.
     * * @param id O userId (String) do usuário a ser buscado.
     * @return Um ResponseEntity 200 OK com o usuário se encontrado, ou 404 Not Found.
     */
    @GetMapping("/{id}")
    public ResponseEntity<AppUser> getUserById(@PathVariable String id) {
        return appUserRepository.findById(id)
                .map(ResponseEntity::ok) 
                .orElse(ResponseEntity.notFound().build()); 
    }

    /**
     * RF04 - Atualiza as informações de um usuário existente.
     */
    @PutMapping("/{id}")
    public ResponseEntity<AppUser> updateUser(@PathVariable String id, @Valid @RequestBody AppUser userDetails) {
        return appUserRepository.findById(id)
                .map(existingUser -> {
                    existingUser.setScreenName(userDetails.getScreenName());
                    
                    // Só atualiza a senha se ela for diferente da hasheada
                    if (userDetails.getPassword() != null && !userDetails.getPassword().isEmpty()) {
                        if (!passwordEncoder.matches(userDetails.getPassword(), existingUser.getPassword())) {
                             existingUser.setPassword(passwordEncoder.encode(userDetails.getPassword()));
                        }
                    }
                    // ---------------------------------
                    existingUser.setProfileImage(userDetails.getProfileImage());
                    existingUser.setBio(userDetails.getBio());
                    existingUser.setFollowing(userDetails.getFollowing());
                    existingUser.setRole(userDetails.getRole());
                    return ResponseEntity.ok(appUserRepository.save(existingUser));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * RF05 - Exclui um usuário do sistema.
     * * @param id O userId (String) do usuário a ser excluído.
     * @return Um ResponseEntity 200 OK (vazio) se excluído, ou 404 Not Found.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        return appUserRepository.findById(id)
                .map(user -> {
                    appUserRepository.delete(user);
                    return ResponseEntity.ok().build(); 
                })
                .orElse(ResponseEntity.notFound().build());
    }
}