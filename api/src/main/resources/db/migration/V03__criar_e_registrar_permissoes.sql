CREATE TABLE permissao (
	id BIGINT(20) PRIMARY KEY,
	description VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE usuario_permissao (
	id_usuario BIGINT(20) NOT NULL,
	id_permissao BIGINT(20) NOT NULL,
	PRIMARY KEY (id_usuario, id_permissao),
	FOREIGN KEY (id_usuario) REFERENCES usuario(id),
	FOREIGN KEY (id_permissao) REFERENCES permissao(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- admin
INSERT INTO usuario (id, name, email, password, phone, type, active)
	values (5, 'Administrador', 'admin@adotapet.com', '$2b$10$0qDzQLNiS2P/92mMZm8KJuN6KI9u3d3tWT.wsP0ZGMmSzBVjecgp.', '(16) 99999-0000', 'ADMIN', 1);

-- usuario
INSERT INTO permissao (id, description) values
	(1, 'ROLE_REGISTER_USER'),
	(2, 'ROLE_REMOVE_USER'),
	(3, 'ROLE_SEARCH_USER');

-- animal
INSERT INTO permissao (id, description) values
	(4, 'ROLE_REGISTER_ANIMAL'),
	(5, 'ROLE_REMOVE_ANIMAL'),
	(6, 'ROLE_SEARCH_ANIMAL');

-- solicitacao de adocao
INSERT INTO permissao (id, description) values
	(7, 'ROLE_REGISTER_ADOPTION'),
	(8, 'ROLE_REMOVE_ADOPTION'),
	(9, 'ROLE_SEARCH_ADOPTION'),
	(10, 'ROLE_MANAGE_ADOPTION');

-- admin: todas as permissões
INSERT INTO usuario_permissao (id_usuario, id_permissao) values
	(5, 1),
	(5, 2),
	(5, 3),
	(5, 4),
	(5, 5),
	(5, 6),
	(5, 7),
	(5, 8),
	(5, 9),
	(5, 10);

-- protetores: gerenciam animais, consultam e administram solicitações
INSERT INTO usuario_permissao (id_usuario, id_permissao) values
	(1, 4),
	(1, 5),
	(1, 6),
	(1, 9),
	(1, 10),
	(2, 4),
	(2, 5),
	(2, 6),
	(2, 9),
	(2, 10);

-- adotantes: gerenciam suas solicitações de adoção
INSERT INTO usuario_permissao (id_usuario, id_permissao) values
	(3, 7),
	(3, 8),
	(3, 9),
	(4, 7),
	(4, 8),
	(4, 9);
