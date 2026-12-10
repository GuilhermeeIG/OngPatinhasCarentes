package br.edu.ifsp.adotapet.resource;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.edu.ifsp.adotapet.domain.model.Animal;
import br.edu.ifsp.adotapet.domain.model.AnimalSize;
import br.edu.ifsp.adotapet.domain.model.AnimalStatus;
import br.edu.ifsp.adotapet.domain.model.Species;
import br.edu.ifsp.adotapet.repository.AnimalRepository;
import br.edu.ifsp.adotapet.repository.filter.AnimalSpecifications;
import br.edu.ifsp.adotapet.resource.dto.PageResponse;
import br.edu.ifsp.adotapet.security.UsuarioLogado;
import br.edu.ifsp.adotapet.service.AnimalService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/animais")
public class AnimalResource {

	@Autowired
	private AnimalRepository animalRepository;

	@Autowired
	private AnimalService animalService;

	@Autowired
	private UsuarioLogado usuarioLogado;

	private static final int MAX_PAGE_SIZE = 50;

	// Vitrine pública de animais: filtros e paginação são feitos no banco.
	// Ex.: GET /animais?name=rex&species=CACHORRO&size=PEQUENO&status=DISPONIVEL&page=0&pageSize=12
	@GetMapping
	public PageResponse<Animal> list(
			@RequestParam(required = false) String name,
			@RequestParam(required = false) Species species,
			@RequestParam(required = false) AnimalSize size,
			@RequestParam(required = false) AnimalStatus status,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "12") int pageSize) {
		int safePage = Math.max(page, 0);
		int safeSize = Math.min(Math.max(pageSize, 1), MAX_PAGE_SIZE);
		Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by("id"));
		return PageResponse.of(animalRepository.findAll(
				AnimalSpecifications.comFiltros(name, species, size, status), pageable));
	}

	@GetMapping("/{id}")
	public ResponseEntity<Animal> findById(@PathVariable Long id) {
		Optional<Animal> animal = animalRepository.findById(id);
		if(animal.isPresent()) {
			return ResponseEntity.ok(animal.get());
		}
		return ResponseEntity.notFound().build();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasAuthority('ROLE_REGISTER_ANIMAL')")
	public Animal create(@Valid @RequestBody Animal animal, Authentication authentication) {
		// O responsável é o usuário do token (o protetor não cadastra em nome de outro)
		return animalService.save(animal, usuarioLogado.get(authentication));
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('ROLE_REMOVE_ANIMAL')")
	public void remove(@PathVariable Long id, Authentication authentication) {
		// O protetor só exclui os próprios animais; o administrador, qualquer um
		animalService.remove(id, usuarioLogado.get(authentication));
	}

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('ROLE_REGISTER_ANIMAL')")
	public ResponseEntity<Animal> update(@PathVariable Long id,
			@Valid @RequestBody Animal animal, Authentication authentication) {
		Animal animalSaved = animalService.update(id, animal, usuarioLogado.get(authentication));
		return ResponseEntity.ok(animalSaved);
	}
}
