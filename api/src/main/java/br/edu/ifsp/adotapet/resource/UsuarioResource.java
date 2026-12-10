package br.edu.ifsp.adotapet.resource;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.UsuarioRepository;
import br.edu.ifsp.adotapet.service.UsuarioService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/usuarios")
public class UsuarioResource {

	@Autowired
	private UsuarioRepository usuarioRepository;

	@Autowired
	private UsuarioService usuarioService;

	@GetMapping
	@PreAuthorize("hasAuthority('ROLE_SEARCH_USER')")
	public List<Usuario> findAll(){
		return usuarioRepository.findAll();
	}

	// Dados do usuário autenticado (qualquer usuário logado)
	@GetMapping("/me")
	public Usuario me(Authentication authentication) {
		return usuarioRepository.findByEmail(authentication.getName())
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
	}

	// Cadastro público de novos usuários (adotantes e protetores)
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public Usuario create(@Valid @RequestBody Usuario usuario) {
		return usuarioService.save(usuario);
	}

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('ROLE_SEARCH_USER')")
	public ResponseEntity<Usuario> findById(@PathVariable Long id){
		Optional<Usuario> usuario = usuarioRepository.findById(id);
		if(usuario.isPresent()) {
			return ResponseEntity.ok(usuario.get());
		}
		return ResponseEntity.notFound().build();
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('ROLE_REMOVE_USER')")
	public void remove(@PathVariable Long id) {
		usuarioRepository.deleteById(id);
	}

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('ROLE_REGISTER_USER')")
	public ResponseEntity<Usuario> update(@PathVariable Long id,
			@Valid @RequestBody Usuario usuario){
		Usuario usuarioSaved = usuarioService.update(id, usuario);
		return ResponseEntity.ok(usuarioSaved);
	}

	@PutMapping("/{id}/active")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('ROLE_REGISTER_USER')")
	public void updateActiveProperty(@PathVariable Long id,
			@RequestBody Boolean active) {
		usuarioService.updateActiveProperty(id, active);
	}

}
