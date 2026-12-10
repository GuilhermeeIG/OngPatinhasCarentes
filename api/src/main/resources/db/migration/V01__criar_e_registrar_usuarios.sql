CREATE TABLE usuario (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  name varchar(50) NOT NULL,
  email varchar(50) NOT NULL,
  password varchar(150) NOT NULL,
  phone varchar(20),
  type varchar(30) NOT NULL,
  active tinyint(1) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- Todas as senhas de exemplo são "123456" (armazenadas com BCrypt)
INSERT INTO usuario (id, name, email, password, phone, type, active)
	values (1, 'ONG Patinhas Carentes', 'protetor1@adotapet.com', '$2b$10$0qDzQLNiS2P/92mMZm8KJuN6KI9u3d3tWT.wsP0ZGMmSzBVjecgp.', '(16) 99999-0001', 'PROTETOR', 1);
INSERT INTO usuario (id, name, email, password, phone, type, active)
	values (2, 'Abrigo Esperança Animal', 'protetor2@adotapet.com', '$2b$10$0qDzQLNiS2P/92mMZm8KJuN6KI9u3d3tWT.wsP0ZGMmSzBVjecgp.', '(16) 99999-0002', 'PROTETOR', 1);
INSERT INTO usuario (id, name, email, password, phone, type, active)
	values (3, 'João da Silva', 'adotante1@adotapet.com', '$2b$10$0qDzQLNiS2P/92mMZm8KJuN6KI9u3d3tWT.wsP0ZGMmSzBVjecgp.', '(16) 98888-0003', 'ADOTANTE', 1);
INSERT INTO usuario (id, name, email, password, phone, type, active)
	values (4, 'Maria de Souza', 'adotante2@adotapet.com', '$2b$10$0qDzQLNiS2P/92mMZm8KJuN6KI9u3d3tWT.wsP0ZGMmSzBVjecgp.', '(16) 98888-0004', 'ADOTANTE', 1);
