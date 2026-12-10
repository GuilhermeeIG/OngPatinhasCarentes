package br.edu.ifsp.adotapet.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import br.edu.ifsp.adotapet.domain.model.Permissao;
import br.edu.ifsp.adotapet.domain.model.UserType;
import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.PermissaoRepository;
import br.edu.ifsp.adotapet.repository.UsuarioRepository;
import br.edu.ifsp.adotapet.service.exception.TipoUsuarioNaoPermitidoException;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

	@Mock
	private UsuarioRepository usuarioRepository;

	@Mock
	private PermissaoRepository permissaoRepository;

	@Mock
	private PasswordEncoder passwordEncoder;

	@InjectMocks
	private UsuarioService usuarioService;

	private Usuario novoUsuario(UserType type) {
		Usuario usuario = new Usuario();
		usuario.setName("Fulano de Tal");
		usuario.setEmail("fulano@example.com");
		usuario.setPassword("123456");
		usuario.setType(type);
		return usuario;
	}

	@Test
	void cadastroPublicoNaoAceitaAdmin() {
		assertThrows(TipoUsuarioNaoPermitidoException.class,
				() -> usuarioService.save(novoUsuario(UserType.ADMIN)));

		verify(usuarioRepository, never()).save(any());
		verify(permissaoRepository, never()).findAllById(any());
	}

	@Test
	void cadastroPublicoExigeTipo() {
		assertThrows(TipoUsuarioNaoPermitidoException.class,
				() -> usuarioService.save(novoUsuario(null)));

		verify(usuarioRepository, never()).save(any());
	}

	@Test
	void adotanteRecebeApenasPermissoesDeAdotante() {
		when(passwordEncoder.encode("123456")).thenReturn("hash");
		when(permissaoRepository.findAllById(List.of(7L, 8L, 9L))).thenReturn(List.of(new Permissao()));
		when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

		Usuario salvo = usuarioService.save(novoUsuario(UserType.ADOTANTE));

		assertEquals(UserType.ADOTANTE, salvo.getType());
		assertEquals("hash", salvo.getPassword());
		assertEquals(Boolean.TRUE, salvo.getActive());
		verify(permissaoRepository).findAllById(List.of(7L, 8L, 9L));
	}

	@Test
	void protetorRecebeApenasPermissoesDeProtetor() {
		when(passwordEncoder.encode("123456")).thenReturn("hash");
		when(permissaoRepository.findAllById(List.of(4L, 5L, 6L, 9L, 10L))).thenReturn(List.of(new Permissao()));
		when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

		usuarioService.save(novoUsuario(UserType.PROTETOR));

		verify(permissaoRepository).findAllById(List.of(4L, 5L, 6L, 9L, 10L));
	}

	@Test
	void cadastroPublicoIgnoraIdEnviadoPeloCliente() {
		// Com id preenchido, o save() faria um UPDATE em um usuário existente (ex.: o admin).
		Usuario usuario = novoUsuario(UserType.ADOTANTE);
		usuario.setId(5L);
		when(passwordEncoder.encode("123456")).thenReturn("hash");
		when(permissaoRepository.findAllById(any())).thenReturn(List.of());
		when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

		Usuario salvo = usuarioService.save(usuario);

		assertNull(salvo.getId());
	}
}
