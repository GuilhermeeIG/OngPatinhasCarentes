package br.edu.ifsp.adotapet.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import br.edu.ifsp.adotapet.domain.model.Permissao;
import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.PermissaoRepository;
import br.edu.ifsp.adotapet.repository.UsuarioRepository;

@Service
public class UsuarioService {

	@Autowired
	private UsuarioRepository usuarioRepository;

	@Autowired
	private PermissaoRepository permissaoRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;

	public Usuario save(Usuario usuario) {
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
		List<Long> ids = new ArrayList<>();
		switch (usuario.getType()) {
			case ADMIN -> ids.addAll(List.of(1L, 2L, 3L, 4L, 5L, 6L, 7L, 8L, 9L, 10L));
			case PROTETOR -> ids.addAll(List.of(4L, 5L, 6L, 9L, 10L));
			case ADOTANTE -> ids.addAll(List.of(7L, 8L, 9L));
		}
		return permissaoRepository.findAllById(ids);
	}

}
