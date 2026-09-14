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

import br.edu.ifsp.adotapet.domain.model.Animal;
import br.edu.ifsp.adotapet.repository.AnimalRepository;
import br.edu.ifsp.adotapet.service.AnimalService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/animais")
public class AnimalResource {

	@Autowired
	private AnimalRepository animalRepository;

	@Autowired
	private AnimalService animalService;

	// Vitrine pública de animais
	@GetMapping
	public List<Animal> list(){
		return animalRepository.findAll();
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
	public Animal create(@Valid @RequestBody Animal animal) {
		return animalService.save(animal);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@PreAuthorize("hasAuthority('ROLE_REMOVE_ANIMAL')")
	public void remove(@PathVariable Long id) {
		animalRepository.deleteById(id);
	}

	@PutMapping("/{id}")
	@PreAuthorize("hasAuthority('ROLE_REGISTER_ANIMAL')")
	public ResponseEntity<Animal> update(@PathVariable Long id,
			@Valid @RequestBody Animal animal) {
		Animal animalSaved = animalService.update(id, animal);
		return ResponseEntity.ok(animalSaved);
	}
}
