package br.edu.ifsp.adotapet.domain.model;

public enum AnimalSize {

	PEQUENO("Pequeno"),
	MEDIO("Médio"),
	GRANDE("Grande");

	private String description;

	private AnimalSize(String description) {
		this.description = description;
	}

	public String getDescription() {
		return description;
	}

}
