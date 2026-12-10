package br.edu.ifsp.adotapet.domain.model;

public enum UserType {

	ADMIN("Administrador"),
	PROTETOR("Protetor"),
	ADOTANTE("Adotante");

	private String description;

	private UserType(String description) {
		this.description = description;
	}

	public String getDescription() {
		return description;
	}

}
