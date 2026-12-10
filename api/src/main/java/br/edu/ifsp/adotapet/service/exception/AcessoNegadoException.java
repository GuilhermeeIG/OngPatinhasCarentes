package br.edu.ifsp.adotapet.service.exception;

/**
 * Lançada quando o usuário logado tenta acessar ou alterar um registro
 * que não é dele (ex.: protetor editando animal de outro protetor).
 */
public class AcessoNegadoException extends RuntimeException {

	private static final long serialVersionUID = 1L;

	public AcessoNegadoException(String message) {
		super(message);
	}

}
