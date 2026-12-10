package br.edu.ifsp.adotapet.service.exception;

/**
 * Lançada quando o cadastro público tenta criar um usuário de um tipo
 * que não pode ser obtido por auto-cadastro (ex.: ADMIN).
 */
public class TipoUsuarioNaoPermitidoException extends RuntimeException {

	private static final long serialVersionUID = 1L;

	public TipoUsuarioNaoPermitidoException(String message) {
		super(message);
	}

}
