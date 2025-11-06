package br.pucgoias.sistemasdistribuidos.tweet_api.repository;

import br.pucgoias.sistemasdistribuidos.tweet_api.model.Tweet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repositório Spring Data JPA para a entidade Tweet.
 * Fornece métodos CRUD (Create, Read, Update, Delete) prontos para Tweet.
 * O 'Integer' no JpaRepository refere-se ao tipo da Chave Primária (id)[cite: 25].
 */
@Repository
public interface TweetRepository extends JpaRepository<Tweet, Integer> {
    // Métodos CRUD como save(), findById(), findAll(), deleteById() 
    // são herdados automaticamente.
}