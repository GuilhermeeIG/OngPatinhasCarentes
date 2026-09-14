package br.edu.ifsp.adotapet.domain.model;

public enum RequestStatus {

	PENDENTE("Pendente"),
	APROVADA("Aprovada"),
	RECUSADA("Recusada"),
	CANCELADA("Cancelada"),
	CONCLUIDA("Concluída");

	private String description;

	private RequestStatus(String description) {
		this.description = description;
	}

	public String getDescription() {
		return description;
	}

}
