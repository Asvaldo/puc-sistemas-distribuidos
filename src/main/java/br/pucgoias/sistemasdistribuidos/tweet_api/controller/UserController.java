package br.pucgoias.sistemasdistribuidos.tweet_api.controller;

import br.pucgoias.sistemasdistribuidos.tweet_api.model.User;
import br.pucgoias.sistemasdistribuidos.tweet_api.repository.UserRepository;
import jakarta.validation.Valid; // Mantenha esta importação
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller REST para gerenciar operações de CRUD para Usuários.
 * Expõe endpoints para /api/v1/users.
 * * @author Luan Passarinho (substitua pelo seu nome)
 * @version 1.0
 */
@RestController 
@RequestMapping("/api/v1/users") 
public class UserController {

    @Autowired 
    private UserRepository userRepository;

    /**
     * RF02 - Lista todos os usuários cadastrados no sistema.
     * * @return Uma lista (List) de objetos User.
     */
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /**
     * RF01 - Cadastra um novo usuário no sistema.
     * Ativa a validação (ex: senha > 4 caracteres).
     * * @param user O objeto User enviado no corpo da requisição (JSON).
     * @return O objeto User salvo com os dados completos.
     */
    @PostMapping
    public User createUser(@Valid @RequestBody User user) {
        return userRepository.save(user);
    }

    /**
     * RF03 - Consulta um usuário específico pelo seu ID.
     * * @param id O userId (String) do usuário a ser buscado.
     * @return Um ResponseEntity 200 OK com o usuário se encontrado, ou 404 Not Found.
     */
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable String id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok) 
                .orElse(ResponseEntity.notFound().build()); 
    }

    /**
     * RF04 - Atualiza as informações de um usuário existente.
     * * @param id O userId (String) do usuário a ser atualizado.
     * @param userDetails O objeto User com as novas informações.
     * @return Um ResponseEntity 200 OK com o usuário atualizado, ou 404 Not Found.
     */
    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable String id, @Valid @RequestBody User userDetails) {
        return userRepository.findById(id)
                .map(existingUser -> {
                    existingUser.setScreenName(userDetails.getScreenName());
                    existingUser.setPassword(userDetails.getPassword());
                    existingUser.setProfileImage(userDetails.getProfileImage());
                    existingUser.setBio(userDetails.getBio());
                    existingUser.setFollowing(userDetails.getFollowing());
                    existingUser.setRole(userDetails.getRole());
                    return ResponseEntity.ok(userRepository.save(existingUser));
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
        return userRepository.findById(id)
                .map(user -> {
                    userRepository.delete(user);
                    return ResponseEntity.ok().build(); 
                })
                .orElse(ResponseEntity.notFound().build());
    }
}