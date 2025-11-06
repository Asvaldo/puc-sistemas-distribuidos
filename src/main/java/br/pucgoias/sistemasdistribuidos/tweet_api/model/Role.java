package br.pucgoias.sistemasdistribuidos.tweet_api.model;

/**
 * Enumeração que define os papéis/funções possíveis para um usuário.
 * Mapeia o diagrama 'Role'[cite: 39].
 */
public enum Role {
    /**
     * Papel de Administrador[cite: 40].
     */
    ADMIN,
    
    /**
     * Papel de Usuário padrão[cite: 41].
     */
    USER
}