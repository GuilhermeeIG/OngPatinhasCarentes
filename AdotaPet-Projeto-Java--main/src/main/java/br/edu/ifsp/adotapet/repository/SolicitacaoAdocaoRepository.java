package br.edu.ifsp.adotapet.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.edu.ifsp.adotapet.domain.model.SolicitacaoAdocao;

public interface SolicitacaoAdocaoRepository extends
	JpaRepository<SolicitacaoAdocao, Long>{

}
