package br.edu.ifsp.adotapet.service;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.stereotype.Service;

import br.edu.ifsp.adotapet.domain.model.Animal;
import br.edu.ifsp.adotapet.domain.model.AnimalStatus;
import br.edu.ifsp.adotapet.domain.model.RequestStatus;
import br.edu.ifsp.adotapet.domain.model.SolicitacaoAdocao;
import br.edu.ifsp.adotapet.repository.AnimalRepository;
import br.edu.ifsp.adotapet.repository.SolicitacaoAdocaoRepository;
import br.edu.ifsp.adotapet.service.exception.AnimalIndisponivelException;

@Service
public class SolicitacaoAdocaoService {

	@Autowired
	private SolicitacaoAdocaoRepository solicitacaoRepository;

	@Autowired
	private AnimalRepository animalRepository;

	public SolicitacaoAdocao save(SolicitacaoAdocao solicitacao) {
		Animal animal = animalRepository.findById(solicitacao.getAnimal().getId())
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
		if(animal.getStatus() != AnimalStatus.DISPONIVEL) {
			throw new AnimalIndisponivelException();
		}
		solicitacao.setStatus(RequestStatus.PENDENTE);
		solicitacao.setDate(LocalDate.now());
		return solicitacaoRepository.save(solicitacao);
	}

	public SolicitacaoAdocao updateStatus(Long id, RequestStatus status) {
		SolicitacaoAdocao solicitacaoSaved = findSolicitacaoById(id);
		solicitacaoSaved.setStatus(status);

		// Reflexo no animal conforme o andamento da solicitação
		Animal animal = solicitacaoSaved.getAnimal();
		if(status == RequestStatus.APROVADA) {
			animal.setStatus(AnimalStatus.EM_PROCESSO);
		} else if(status == RequestStatus.CONCLUIDA) {
			animal.setStatus(AnimalStatus.ADOTADO);
		} else if(status == RequestStatus.RECUSADA || status == RequestStatus.CANCELADA) {
			animal.setStatus(AnimalStatus.DISPONIVEL);
		}
		animalRepository.save(animal);

		return solicitacaoRepository.save(solicitacaoSaved);
	}

	public SolicitacaoAdocao findSolicitacaoById(Long id) {
		SolicitacaoAdocao solicitacaoSaved = solicitacaoRepository.findById(id)
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
		return solicitacaoSaved;
	}

}
