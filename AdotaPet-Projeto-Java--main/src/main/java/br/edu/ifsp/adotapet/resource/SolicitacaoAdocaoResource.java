package br.edu.ifsp.adotapet.resource;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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
import br.edu.ifsp.adotapet.repository.SolicitacaoAdocaoRepository;
import br.edu.ifsp.adotapet.service.SolicitacaoAdocaoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/solicitacoes-adocao")
public class SolicitacaoAdocaoResource {

	@Autowired
	private SolicitacaoAdocaoRepository solicitacaoRepository;

	@Autowired
	private SolicitacaoAdocaoService solicitacaoService;

	@GetMapping
	@PreAuthorize("hasAuthority('ROLE_SEARCH_ADOPTION')")
	public List<SolicitacaoAdocao> list(){
		return solicitacaoRepository.findAll();
	}

	@GetMapping("/{id}")
	@PreAuthorize("hasAuthority('ROLE_SEARCH_ADOPTION')")
	public ResponseEntity<SolicitacaoAdocao> findById(@PathVariable Long id) {
		Optional<SolicitacaoAdocao> solicitacao = solicitacaoRepository.findById(id);
		if(solicitacao.isPresent()) {
			return ResponseEntity.ok(solicitacao.get());
		}
		return ResponseEntity.notFound().build();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('ROLE_REGISTER_ADOPTION')")
	public SolicitacaoAdocao create(@Valid @RequestBody SolicitacaoAdocao solicitacao) {
		return solicitacaoService.save(solicitacao);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('ROLE_REMOVE_ADOPTION')")
	public void remove(@PathVariable Long id) {
		solicitacaoRepository.deleteById(id);
	}

	@PutMapping("/{id}/status")
	@PreAuthorize("hasAuthority('ROLE_MANAGE_ADOPTION')")
	public ResponseEntity<SolicitacaoAdocao> updateStatus(@PathVariable Long id,
			@RequestBody RequestStatus status) {
		SolicitacaoAdocao solicitacaoSaved = solicitacaoService.updateStatus(id, status);
		return ResponseEntity.ok(solicitacaoSaved);
	}
}
