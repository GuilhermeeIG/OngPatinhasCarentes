package br.edu.ifsp.adotapet.repository.filter;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import br.edu.ifsp.adotapet.domain.model.Animal;
import br.edu.ifsp.adotapet.domain.model.AnimalSize;
import br.edu.ifsp.adotapet.domain.model.AnimalStatus;
import br.edu.ifsp.adotapet.domain.model.Species;
import jakarta.persistence.criteria.Predicate;

/**
 * Monta a consulta de animais a partir dos filtros da vitrine.
 * Filtro nulo ou vazio é ignorado.
 */
public final class AnimalSpecifications {

	private AnimalSpecifications() {
	}

	public static Specification<Animal> comFiltros(String name, Species species,
			AnimalSize size, AnimalStatus status) {
		return (root, query, builder) -> {
			List<Predicate> predicates = new ArrayList<>();
			if (name != null && !name.isBlank()) {
				String like = "%" + escapeLike(name.trim().toLowerCase()) + "%";
				predicates.add(builder.like(builder.lower(root.get("name")), like, '\\'));
			}
			if (species != null) {
				predicates.add(builder.equal(root.get("species"), species));
			}
			if (size != null) {
				predicates.add(builder.equal(root.get("size"), size));
			}
			if (status != null) {
				predicates.add(builder.equal(root.get("status"), status));
			}
			return builder.and(predicates.toArray(new Predicate[0]));
		};
	}

	// Evita que % e _ digitados pelo usuário funcionem como curingas
	private static String escapeLike(String value) {
		return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
	}
}
