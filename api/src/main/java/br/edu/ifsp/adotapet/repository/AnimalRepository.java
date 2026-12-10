package br.edu.ifsp.adotapet.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import br.edu.ifsp.adotapet.domain.model.Animal;

public interface AnimalRepository extends
	JpaRepository<Animal, Long>, JpaSpecificationExecutor<Animal> {

}
