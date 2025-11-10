package br.pucgoias.sistemasdistribuidos.tweet_api.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.FetchType;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size; 
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

/**
 * Entidade JPA que representa um Usuário no banco de dados.
 * Mapeia o diagrama de classe 'User'[cite: 23].
 * A tabela foi nomeada 'users' para evitar conflito com a palavra reservada SQL 'USER'.
 */
@Data 
@NoArgsConstructor 
@AllArgsConstructor 
@Entity 
@Table(name = "users") 
public class AppUser {

    /**
     * Chave primária do usuário. É uma String (nome de login)[cite: 27].
     */
    @Id 
    private String userId; 

    /**
     * Senha do usuário[cite: 28].
     * Deve ter no mínimo 4 caracteres, validado pelo @Size.
     */
    @Size(min = 4, message = "A senha deve ter pelo menos 4 caracteres.")
    private String password; 
    
    /**
     * Nome de tela (exibição) do usuário[cite: 32].
     */
    private String screenName; 
    
    /**
     * URL ou nome do arquivo da imagem de perfil[cite: 33].
     */
    private String profileImage; 
    
    /**
     * Campo para listar quem o usuário segue[cite: 34].
     * (Simplificado como String, conforme diagrama).
     */
    private String following; 
    
    /**
     * Biografia do usuário[cite: 35].
     */
    private String bio; 

    /**
     * Papel/Função do usuário no sistema (ADMIN ou USER)[cite: 37, 39].
     * Armazenado como String no banco.
     */
    @Enumerated(EnumType.STRING) 
    private Role role; 

    /**
     * Relacionamento: Um usuário pode ter muitos tweets[cite: 26, 30].
     * 'mappedBy = "user"' indica que a classe Tweet gerencia a chave estrangeira.
     */
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("user")
    private List<Tweet> tweets;
}