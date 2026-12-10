package br.edu.ifsp.adotapet.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.stereotype.Service;

import br.edu.ifsp.adotapet.domain.model.Animal;
import br.edu.ifsp.adotapet.domain.model.AnimalStatus;
import br.edu.ifsp.adotapet.domain.model.RequestStatus;
import br.edu.ifsp.adotapet.domain.model.SolicitacaoAdocao;
import br.edu.ifsp.adotapet.domain.model.UserType;
import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.AnimalRepository;
import br.edu.ifsp.adotapet.repository.SolicitacaoAdocaoRepository;
import br.edu.ifsp.adotapet.security.UsuarioLogado;
import br.edu.ifsp.adotapet.service.exception.AcessoNegadoException;
import br.edu.ifsp.adotapet.service.exception.AnimalIndisponivelException;

@Service
public class SolicitacaoAdocaoService {

	@Autowired
	private SolicitacaoAdocaoRepository solicitacaoRepository;

	@Autowired
	private AnimalRepository animalRepository;

	// Cada perfil enxerga só o que é seu:
	// - administrador: todas as solicitações;
	// - protetor: as solicitações dos animais pelos quais é responsável;
	// - adotante: as solicitações que ele mesmo fez.
	public List<SolicitacaoAdocao> list(Usuario logado) {
		if (UsuarioLogado.isAdmin(logado)) {
			return solicitacaoRepository.findAll();
		}
		if (logado.getType() == UserType.PROTETOR) {
			return solicitacaoRepository.findByAnimalGuardianId(logado.getId());
		}
		return solicitacaoRepository.findByApplicantId(logado.getId());
	}

	public SolicitacaoAdocao findById(Long id, Usuario logado) {
		SolicitacaoAdocao solicitacao = findSolicitacaoById(id);
		if (!UsuarioLogado.isAdmin(logado) && !isInteressado(solicitacao, logado)
				&& !isResponsavelPeloAnimal(solicitacao, logado)) {
			throw new AcessoNegadoException("A solicitação " + id + " não pertence ao usuário logado");
		}
		return solicitacao;
	}

	// O interessado (applicant) vem do token, nunca do corpo da requisição.
	public SolicitacaoAdocao save(SolicitacaoAdocao solicitacao, Usuario logado) {
		Animal animal = animalRepository.findById(solicitacao.getAnimal().getId())
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
		if(animal.getStatus() != AnimalStatus.DISPONIVEL) {
			throw new AnimalIndisponivelException();
		}
		solicitacao.setApplicant(logado);
		solicitacao.setStatus(RequestStatus.PENDENTE);
		solicitacao.setDate(LocalDate.now());
		return solicitacaoRepository.save(solicitacao);
	}

	// Só o responsável pelo animal (ou o administrador) decide sobre a solicitação.
	public SolicitacaoAdocao updateStatus(Long id, RequestStatus status, Usuario logado) {
		SolicitacaoAdocao solicitacaoSaved = findSolicitacaoById(id);
		if (!UsuarioLogado.isAdmin(logado) && !isResponsavelPeloAnimal(solicitacaoSaved, logado)) {
			throw new AcessoNegadoException("O animal da solicitação " + id + " não pertence ao usuário logado");
		}
		solicitacaoSaved.setStatus(status);

		// Reflexo no animal conforme o andamento da solicitação:
		// aprovada (ou concluída) -> o animal passa a constar como adotado na vitrine
		Animal animal = solicitacaoSaved.getAnimal();
		if(status == RequestStatus.APROVADA || status == RequestStatus.CONCLUIDA) {
			animal.setStatus(AnimalStatus.ADOTADO);
		} else if(status == RequestStatus.RECUSADA || status == RequestStatus.CANCELADA) {
			animal.setStatus(AnimalStatus.DISPONIVEL);
		}
		animalRepository.save(animal);

		return solicitacaoRepository.save(solicitacaoSaved);
	}

	// Só quem fez a solicitação (ou o administrador) pode cancelá-la.
	public void remove(Long id, Usuario logado) {
		SolicitacaoAdocao solicitacao = findSolicitacaoById(id);
		if (!UsuarioLogado.isAdmin(logado) && !isInteressado(solicitacao, logado)) {
			throw new AcessoNegadoException("A solicitação " + id + " não pertence ao usuário logado");
		}
		solicitacaoRepository.delete(solicitacao);
	}

	public SolicitacaoAdocao findSolicitacaoById(Long id) {
		SolicitacaoAdocao solicitacaoSaved = solicitacaoRepository.findById(id)
				.orElseThrow(() -> new EmptyResultDataAccessException(1));
		return solicitacaoSaved;
	}

	private boolean isInteressado(SolicitacaoAdocao solicitacao, Usuario logado) {
		return solicitacao.getApplicant() != null
				&& solicitacao.getApplicant().getId().equals(logado.getId());
	}

	private boolean isResponsavelPeloAnimal(SolicitacaoAdocao solicitacao, Usuario logado) {
		return solicitacao.getAnimal().getGuardian() != null
				&& solicitacao.getAnimal().getGuardian().getId().equals(logado.getId());
	}

}
