package br.pucgoias.sistemasdistribuidos.tweet_api.repository;

import br.pucgoias.sistemasdistribuidos.tweet_api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repositório Spring Data JPA para a entidade User.
 * Fornece métodos CRUD (Create, Read, Update, Delete) prontos para User.
 * O 'String' no JpaRepository refere-se ao tipo da Chave Primária (userId)[cite: 27].
 */
@Repository 
public interface UserRepository extends JpaRepository<User, String> {
    // Métodos CRUD como save(), findById(), findAll(), deleteById() 
    // são herdados automaticamente.
}