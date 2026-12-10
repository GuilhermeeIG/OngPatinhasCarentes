package br.edu.ifsp.adotapet.domain.model;

public enum Species {

	CACHORRO("Cachorro"),
	GATO("Gato"),
	AVE("Ave"),
	OUTRO("Outro");

	private String description;

	private Species(String description) {
		this.description = description;
	}

	public String getDescription() {
		return description;
	}

}
