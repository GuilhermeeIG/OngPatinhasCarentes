package br.edu.ifsp.adotapet.domain.model;

public enum Gender {

	MACHO("Macho"),
	FEMEA("Fêmea");

	private String description;

	private Gender(String description) {
		this.description = description;
	}

	public String getDescription() {
		return description;
	}

}
