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
import br.edu.ifsp.adotapet.security.UsuarioLogado;
import br.edu.ifsp.adotapet.service.exception.AcessoNegadoException;
import br.edu.ifsp.adotapet.service.exception.UsuarioInexistenteOuInativoException;

@Service
public class AnimalService {

	@Autowired
	private AnimalRepository animalRepository;

	@Autowired
	private UsuarioRepository usuarioRepository;

	// O responsável (guardian) vem do token: o protetor só cadastra animais em seu
	// próprio nome. O administrador pode informar outro responsável.
	public Animal save(Animal animal, Usuario logado) {
		if (!UsuarioLogado.isAdmin(logado) || animal.getGuardian() == null) {
			animal.setGuardian(logado);
		}
		validarResponsavelAtivo(animal);
		if(animal.getStatus() == null) {
			animal.setStatus(AnimalStatus.DISPONIVEL);
		}
		return animalRepository.save(animal);
	}

	// O protetor só altera os próprios animais e não pode transferi-los para outra pessoa.
	public Animal update(Long id, Animal animal, Usuario logado) {
		Animal animalSaved = findAnimalById(id);
		verificarResponsavel(animalSaved, logado);
		if (!UsuarioLogado.isAdmin(logado) || animal.getGuardian() == null) {
			animal.setGuardian(animalSaved.getGuardian());
		}
		validarResponsavelAtivo(animal);
		BeanUtils.copyProperties(animal, animalSaved, "id");
		return animalRepository.save(animalSaved);
	}

	public void remove(Long id, Usuario logado) {
		Animal animalSaved = findAnimalById(id);
		verificarResponsavel(animalSaved, logado);
		animalRepository.delete(animalSaved);
	}

	private void verificarResponsavel(Animal animal, Usuario logado) {
		if (!UsuarioLogado.isAdmin(logado)
				&& !animal.getGuardian().getId().equals(logado.getId())) {
			throw new AcessoNegadoException("O animal " + animal.getId() + " não pertence ao usuário logado");
		}
	}

	private void validarResponsavelAtivo(Animal animal) {
		Optional<Usuario> guardian = usuarioRepository.findById(animal.getGuardian().getId());
		if(!guardian.isPresent() || !guardian.get().getActive()) {
			throw new UsuarioInexistenteOuInativoException();
		}
	}

	private Animal findAnimalById(Long id) {
		Animal animalSaved = animalRepository.findById(id)
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
		return animalSaved;
	}

}
