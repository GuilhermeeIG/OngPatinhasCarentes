package br.edu.ifsp.adotapet.resource.dto;

import java.util.List;

import org.springframework.data.domain.Page;

/**
 * Resposta paginada estável para o front-end (não depende da serialização
 * interna do Page do Spring Data).
 */
public record PageResponse<T>(
		List<T> content,
		int page,
		int size,
		long totalElements,
		int totalPages) {

	public static <T> PageResponse<T> of(Page<T> page) {
		return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(),
				page.getTotalElements(), page.getTotalPages());
	}
}
