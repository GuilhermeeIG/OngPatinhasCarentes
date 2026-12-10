package br.edu.ifsp.adotapet.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.edu.ifsp.adotapet.domain.model.Permissao;

public interface PermissaoRepository extends JpaRepository<Permissao, Long>{

}
