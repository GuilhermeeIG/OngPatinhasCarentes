CREATE TABLE animal (
	id BIGINT(20) PRIMARY KEY AUTO_INCREMENT,
	name VARCHAR(50) NOT NULL,
	species VARCHAR(20) NOT NULL,
	breed VARCHAR(50),
	age INT NOT NULL,
	gender VARCHAR(20) NOT NULL,
	size VARCHAR(20) NOT NULL,
	description VARCHAR(300),
	status VARCHAR(20) NOT NULL,
	vaccinated TINYINT(1),
	neutered TINYINT(1),
	guardian_id BIGINT(20) NOT NULL,
	FOREIGN KEY (guardian_id) REFERENCES usuario(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

INSERT INTO animal (name, species, breed, age, gender, size, description, status, vaccinated, neutered, guardian_id) values ('Mel', 'CACHORRO', 'SRD', 2, 'FEMEA', 'PEQUENO', 'Cadela dócil e brincalhona, resgatada das ruas.', 'DISPONIVEL', 1, 1, 1);
INSERT INTO animal (name, species, breed, age, gender, size, description, status, vaccinated, neutered, guardian_id) values ('Thor', 'CACHORRO', 'Labrador', 4, 'MACHO', 'GRANDE', 'Cão grande e cheio de energia, ótimo para quintais amplos.', 'DISPONIVEL', 1, 0, 1);
INSERT INTO animal (name, species, breed, age, gender, size, description, status, vaccinated, neutered, guardian_id) values ('Frajola', 'GATO', 'SRD', 1, 'MACHO', 'PEQUENO', 'Gato carinhoso que adora um colo.', 'DISPONIVEL', 1, 1, 2);
INSERT INTO animal (name, species, breed, age, gender, size, description, status, vaccinated, neutered, guardian_id) values ('Nina', 'GATO', 'Siamês', 3, 'FEMEA', 'PEQUENO', 'Gata tranquila, ideal para apartamentos.', 'EM_PROCESSO', 1, 1, 2);
INSERT INTO animal (name, species, breed, age, gender, size, description, status, vaccinated, neutered, guardian_id) values ('Bidu', 'CACHORRO', 'Poodle', 5, 'MACHO', 'MEDIO', 'Companheiro fiel e muito obediente.', 'DISPONIVEL', 1, 1, 1);

CREATE TABLE solicitacao_adocao (
	id BIGINT(20) PRIMARY KEY AUTO_INCREMENT,
	animal_id BIGINT(20) NOT NULL,
	applicant_id BIGINT(20) NOT NULL,
	message VARCHAR(300),
	status VARCHAR(20),
	request_date DATE,
	FOREIGN KEY (animal_id) REFERENCES animal(id),
	FOREIGN KEY (applicant_id) REFERENCES usuario(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

INSERT INTO solicitacao_adocao (animal_id, applicant_id, message, status, request_date) values (1, 3, 'Tenho um apartamento aconchegante para a Mel!', 'PENDENTE', '2026-06-20');
INSERT INTO solicitacao_adocao (animal_id, applicant_id, message, status, request_date) values (4, 4, 'Adoraria adotar a Nina, já tenho experiência com gatos.', 'APROVADA', '2026-06-18');
INSERT INTO solicitacao_adocao (animal_id, applicant_id, message, status, request_date) values (2, 4, 'Tenho um quintal grande para o Thor correr!', 'PENDENTE', '2026-06-22');
