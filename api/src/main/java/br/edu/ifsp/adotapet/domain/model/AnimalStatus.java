package br.edu.ifsp.adotapet.domain.model;

public enum AnimalStatus {

	DISPONIVEL("Disponível"),
	EM_PROCESSO("Em processo"),
	ADOTADO("Adotado");

	private String description;

	private AnimalStatus(String description) {
		this.description = description;
	}

	public String getDescription() {
		return description;
	}

}
