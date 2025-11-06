package br.pucgoias.sistemasdistribuidos.tweet_api;

import java.net.URI;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.context.annotation.Bean;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.IOException;

@SpringBootApplication
public class TweetApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(TweetApiApplication.class, args);
    }

    @Bean
    public ApplicationListener<ApplicationReadyEvent> applicationReadyEventApplicationListener() {
        return event -> {
            System.out.println("--- Aplicação Pronta! Abrindo o navegador... ---");
            browse("http://localhost:8080/");
        };
    }

    private static void browse(String url) {
        String os = System.getProperty("os.name").toLowerCase();
        Runtime rt = Runtime.getRuntime();

        try {
            if (os.contains("win")) {
                // Comando para Windows
                rt.exec("cmd /c start " + url);
            } else if (os.contains("mac")) {
                // Comando para macOS
                rt.exec("open " + url);
            } else if (os.contains("nix") || os.contains("nux")) {
                // Comando para Linux (pode precisar de 'xdg-utils')
                rt.exec("xdg-open " + url);
            } else {
                // Se não for nenhum dos acima, informa no console.
                System.err.println("Sistema operacional não suportado para abertura automática.");
            }
        } catch (IOException e) {
            // Se der erro ao executar o comando
            System.err.println("Erro ao tentar abrir o navegador: " + e.getMessage());
        }
    }
}