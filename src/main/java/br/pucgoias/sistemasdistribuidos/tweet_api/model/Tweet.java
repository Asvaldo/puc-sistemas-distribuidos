package br.pucgoias.sistemasdistribuidos.tweet_api.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime; 

/**
 * Entidade JPA que representa um Tweet no banco de dados.
 * Mapeia o diagrama de classe 'Tweet'[cite: 22].
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Tweet {

    /**
     * Chave primária do tweet (Integer)[cite: 25].
     * É gerada automaticamente pelo banco de dados (auto-incremento).
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) 
    private Integer id; 

    /**
     * O conteúdo textual do tweet[cite: 29].
     */
    private String content; 
    
    /**
     * Data e hora da postagem do tweet[cite: 25].
     * Usamos LocalDateTime por ser mais moderno que java.util.Date.
     */
    private LocalDateTime postTime; 

    /**
     * Relacionamento: Muitos tweets pertencem a um usuário[cite: 26, 31].
     * Esta anotação cria a chave estrangeira 'user_id' na tabela TWEET.
     */
    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties("tweets")
    private AppUser user;
}