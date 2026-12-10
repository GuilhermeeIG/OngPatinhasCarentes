package br.edu.ifsp.adotapet.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.edu.ifsp.adotapet.domain.model.SolicitacaoAdocao;

public interface SolicitacaoAdocaoRepository extends
	JpaRepository<SolicitacaoAdocao, Long>{

	// Solicitações feitas por um adotante
	public List<SolicitacaoAdocao> findByApplicantId(Long applicantId);

	// Solicitações recebidas pelos animais de um protetor
	public List<SolicitacaoAdocao> findByAnimalGuardianId(Long guardianId);

}
