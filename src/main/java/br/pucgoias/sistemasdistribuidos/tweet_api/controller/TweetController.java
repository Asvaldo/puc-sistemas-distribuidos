package br.pucgoias.sistemasdistribuidos.tweet_api.controller;

import br.pucgoias.sistemasdistribuidos.tweet_api.model.Tweet;
import br.pucgoias.sistemasdistribuidos.tweet_api.repository.TweetRepository;
import br.pucgoias.sistemasdistribuidos.tweet_api.repository.UserRepository; 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Controller REST para gerenciar operações de CRUD para Tweets.
 * Expõe endpoints para /api/v1/tweets.
 *
 * @author Luan Passarinho (substitua pelo seu nome)
 * @version 1.0
 */
@RestController
@RequestMapping("/api/v1/tweets") 
public class TweetController {

    @Autowired
    private TweetRepository tweetRepository;
    
    @Autowired 
    private UserRepository userRepository;

    /**
     * RF07 - Lista todos os tweets postados no sistema.
     * @return Uma lista (List) de objetos Tweet.
     */
    @GetMapping
    public List<Tweet> getAllTweets() {
        return tweetRepository.findAll();
    }

    /**
     * RF06 - Cria um novo tweet no sistema.
     * O objeto Tweet no corpo da requisição deve conter um usuário (user.userId)
     * válido para que o tweet seja associado.
     *
     * @param tweet O objeto Tweet enviado no corpo da requisição (JSON).
     * @return Um ResponseEntity 200 OK com o tweet salvo (incluindo ID e postTime),
     * ou 400 Bad Request se o usuário não for fornecido,
     * ou 404 Not Found se o usuário não existir.
     */
    @PostMapping
    public ResponseEntity<Tweet> createTweet(@RequestBody Tweet tweet) {
        // Validação
        if (tweet.getUser() == null || tweet.getUser().getUserId() == null) {
            return ResponseEntity.badRequest().build(); // 400 Bad Request
        }
        
        // Garante que o usuário existe no banco antes de salvar o tweet
        boolean userExists = userRepository.existsById(tweet.getUser().getUserId());
        if (!userExists) {
            return ResponseEntity.notFound().build(); // 404 Not Found (usuário não encontrado)
        }
        
        // Define a hora da postagem no servidor
        tweet.setPostTime(LocalDateTime.now());
        Tweet savedTweet = tweetRepository.save(tweet);
        return ResponseEntity.ok(savedTweet);
    }

    /**
     * RF08 - Consulta um tweet específico pelo seu ID.
     *
     * @param id O ID (Integer) do tweet a ser buscado.
     * @return Um ResponseEntity 200 OK com o tweet se encontrado, ou 404 Not Found.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Tweet> getTweetById(@PathVariable Integer id) {
        return tweetRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * RF09 - Atualiza o conteúdo de um tweet existente.
     * Este método atualiza *apenas* o campo 'content' do tweet.
     *
     * @param id O ID (Integer) do tweet a ser atualizado.
     * @param tweetDetails Um objeto Tweet contendo o novo 'content'.
     * @return Um ResponseEntity 200 OK com o tweet atualizado, ou 404 Not Found.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Tweet> updateTweet(@PathVariable Integer id, @RequestBody Tweet tweetDetails) {
        return tweetRepository.findById(id)
                .map(existingTweet -> {
                    // O requisito é claro: "Atualização de Conteúdo de Tweet"
                    existingTweet.setContent(tweetDetails.getContent()); 
                    return ResponseEntity.ok(tweetRepository.save(existingTweet));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * RF10 - Exclui um tweet do sistema.
     *
     * @param id O ID (Integer) do tweet a ser excluído.
     * @return Um ResponseEntity 200 OK (vazio) se excluído, ou 404 Not Found.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTweet(@PathVariable Integer id) {
        return tweetRepository.findById(id)
                .map(tweet -> {
                    tweetRepository.delete(tweet);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}