package br.edu.ifsp.adotapet.service;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import br.edu.ifsp.adotapet.domain.model.Permissao;
import br.edu.ifsp.adotapet.domain.model.UserType;
import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.PermissaoRepository;
import br.edu.ifsp.adotapet.repository.UsuarioRepository;
import br.edu.ifsp.adotapet.service.exception.TipoUsuarioNaoPermitidoException;

@Service
public class UsuarioService {

	@Autowired
	private UsuarioRepository usuarioRepository;

	@Autowired
	private PermissaoRepository permissaoRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;

	// Tipos que uma pessoa pode escolher sozinha no cadastro público.
	// ADMIN nunca entra aqui: contas de administrador são criadas fora da API pública.
	private static final Set<UserType> TIPOS_AUTO_CADASTRO = EnumSet.of(UserType.ADOTANTE, UserType.PROTETOR);

	// Único caminho de criação de usuário, usado pelo cadastro público (POST /usuarios).
	public Usuario save(Usuario usuario) {
		if (!TIPOS_AUTO_CADASTRO.contains(usuario.getType())) {
			throw new TipoUsuarioNaoPermitidoException(
					"Tipo de usuário não permitido no cadastro público: " + usuario.getType());
		}
		// O id vem do cliente: se fosse mantido, o save() viraria um UPDATE
		// de um usuário existente (inclusive trocando a senha dele).
		usuario.setId(null);
		usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
		usuario.setActive(true);
		usuario.setPermissions(defaultPermissions(usuario));
		return usuarioRepository.save(usuario);
	}

	public Usuario update(Long id, Usuario usuario) {
		Usuario usuarioSaved = findUsuarioById(id);
		// A senha e as permissões não são sobrescritas pela atualização do perfil
		BeanUtils.copyProperties(usuario, usuarioSaved, "id", "password", "permissions");
		return usuarioRepository.save(usuarioSaved);
	}

	public void updateActiveProperty(Long id, Boolean active) {
		Usuario usuarioSaved = findUsuarioById(id);
		usuarioSaved.setActive(active);
		usuarioRepository.save(usuarioSaved);
	}

	public Usuario findUsuarioById(Long id) {
		Usuario usuarioSaved = usuarioRepository.findById(id)
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
		return usuarioSaved;
	}

	// Permissões padrão concedidas no cadastro, conforme o tipo de usuário
	private List<Permissao> defaultPermissions(Usuario usuario) {
		List<Long> ids = switch (usuario.getType()) {
			case PROTETOR -> List.of(4L, 5L, 6L, 9L, 10L);
			case ADOTANTE -> List.of(7L, 8L, 9L);
			default -> throw new TipoUsuarioNaoPermitidoException(
					"Tipo de usuário sem permissões padrão: " + usuario.getType());
		};
		return permissaoRepository.findAllById(ids);
	}

}
