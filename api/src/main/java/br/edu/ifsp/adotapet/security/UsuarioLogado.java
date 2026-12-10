package br.edu.ifsp.adotapet.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import br.edu.ifsp.adotapet.domain.model.UserType;
import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.UsuarioRepository;
import br.edu.ifsp.adotapet.service.exception.UsuarioInexistenteOuInativoException;

// Descobre quem é o usuário pelo access token (authentication.getName() = e-mail).
// A API nunca confia em um id de usuário enviado pelo front: quem está logado
// é sempre o dono do token.
@Component
public class UsuarioLogado {

	@Autowired
	private UsuarioRepository usuarioRepository;

	public Usuario get(Authentication authentication) {
		Usuario usuario = usuarioRepository.findByEmail(authentication.getName())
				.orElseThrow(UsuarioInexistenteOuInativoException::new);
		if (!Boolean.TRUE.equals(usuario.getActive())) {
			throw new UsuarioInexistenteOuInativoException();
		}
		return usuario;
	}

	public static boolean isAdmin(Usuario usuario) {
		return usuario.getType() == UserType.ADMIN;
	}

}
