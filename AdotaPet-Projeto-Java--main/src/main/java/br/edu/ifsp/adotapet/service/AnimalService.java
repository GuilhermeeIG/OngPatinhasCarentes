package br.edu.ifsp.adotapet.service;

import java.util.Optional;

import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.stereotype.Service;

import br.edu.ifsp.adotapet.domain.model.Animal;
import br.edu.ifsp.adotapet.domain.model.AnimalStatus;
import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.AnimalRepository;
import br.edu.ifsp.adotapet.repository.UsuarioRepository;
import br.edu.ifsp.adotapet.service.exception.UsuarioInexistenteOuInativoException;
import jakarta.validation.Valid;

@Service
public class AnimalService {

	@Autowired
	private AnimalRepository animalRepository;

	@Autowired
	private UsuarioRepository usuarioRepository;

	public Animal save(Animal animal) {
		Optional<Usuario> guardian = usuarioRepository.findById(
				animal.getGuardian().getId());
		if(!guardian.isPresent() || !guardian.get().getActive()) {
			throw new UsuarioInexistenteOuInativoException();
		}
		if(animal.getStatus() == null) {
			animal.setStatus(AnimalStatus.DISPONIVEL);
		}
		return animalRepository.save(animal);
	}

	public Animal update(Long id, @Valid Animal animal) {
		Optional<Usuario> guardian = usuarioRepository.findById(
				animal.getGuardian().getId());
		if(!guardian.isPresent() || !guardian.get().getActive()) {
			throw new UsuarioInexistenteOuInativoException();
		}
		Animal animalSaved = findAnimalById(id);
		BeanUtils.copyProperties(animal, animalSaved, "id");
		return animalRepository.save(animalSaved);
	}

	private Animal findAnimalById(Long id) {
		Animal animalSaved = animalRepository.findById(id)
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
		return animalSaved;
	}

}
