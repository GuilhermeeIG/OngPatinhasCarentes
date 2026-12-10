package br.edu.ifsp.adotapet.resource;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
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

import br.edu.ifsp.adotapet.domain.model.RequestStatus;
import br.edu.ifsp.adotapet.domain.model.SolicitacaoAdocao;
import br.edu.ifsp.adotapet.security.UsuarioLogado;
import br.edu.ifsp.adotapet.service.SolicitacaoAdocaoService;
import jakarta.validation.Valid;

// Em todos os métodos o usuário vem do access token (Authentication),
// nunca de um id enviado pelo front.
@RestController
@RequestMapping("/solicitacoes-adocao")
public class SolicitacaoAdocaoResource {

	@Autowired
	private SolicitacaoAdocaoService solicitacaoService;

	@Autowired
	private UsuarioLogado usuarioLogado;

	@GetMapping
	@PreAuthorize("hasAuthority('ROLE_SEARCH_ADOPTION')")
	public List<SolicitacaoAdocao> list(Authentication authentication){
		return solicitacaoService.list(usuarioLogado.get(authentication));
	}

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('ROLE_SEARCH_ADOPTION')")
	public ResponseEntity<SolicitacaoAdocao> findById(@PathVariable Long id, Authentication authentication) {
		return ResponseEntity.ok(solicitacaoService.findById(id, usuarioLogado.get(authentication)));
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('ROLE_REGISTER_ADOPTION')")
	public SolicitacaoAdocao create(@Valid @RequestBody SolicitacaoAdocao solicitacao,
			Authentication authentication) {
		return solicitacaoService.save(solicitacao, usuarioLogado.get(authentication));
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('ROLE_REMOVE_ADOPTION')")
	public void remove(@PathVariable Long id, Authentication authentication) {
		solicitacaoService.remove(id, usuarioLogado.get(authentication));
	}

	@PutMapping("/{id}/status")
	@PreAuthorize("hasAuthority('ROLE_MANAGE_ADOPTION')")
	public ResponseEntity<SolicitacaoAdocao> updateStatus(@PathVariable Long id,
			@RequestBody RequestStatus status, Authentication authentication) {
		SolicitacaoAdocao solicitacaoSaved = solicitacaoService.updateStatus(
				id, status, usuarioLogado.get(authentication));
		return ResponseEntity.ok(solicitacaoSaved);
	}
}
