package br.edu.ifsp.adotapet;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Classe principal da aplicação AdotaPet Web.
 *
 * <p>API REST para proteção animal, permitindo o cadastro, listagem e
 * gerenciamento de animais disponíveis para adoção, além de solicitações
 * de adoção feitas por usuários interessados.</p>
 *
 * Disciplina: CJOWEB2 - Desenvolvimento Web 2.
 */
@SpringBootApplication
public class AdotaPetApplication {

	public static void main(String[] args) {
		SpringApplication.run(AdotaPetApplication.class, args);
	}

}
