// Modelos de objetos do AdotaPet, espelhando as entidades da API.

export class Usuario {
  id!: number;
  name!: string;
  email!: string;
  password!: string;
  phone!: string;
  type = 'ADOTANTE';
  active = true;

  static toJson(usuario: Usuario): any {
    return {
      id: usuario.id,
      name: usuario.name,
      email: usuario.email,
      password: usuario.password,
      phone: usuario.phone,
      type: usuario.type,
      active: usuario.active
    };
  }
}

export class Animal {
  id!: number;
  name!: string;
  species = 'CACHORRO';
  breed!: string;
  age = 0;
  gender = 'MACHO';
  size = 'PEQUENO';
  description!: string;
  photoUrl!: string;
  status = 'DISPONIVEL';
  vaccinated = false;
  neutered = false;
  guardian: any;

  constructor(guardian_id?: number) {
    this.guardian = new Usuario();
    this.guardian.id = guardian_id;
  }

  static toJson(animal: Animal): any {
    return {
      id: animal.id,
      name: animal.name,
      species: animal.species,
      breed: animal.breed ? animal.breed : null,
      age: animal.age != null ? animal.age : 0,
      gender: animal.gender,
      size: animal.size,
      description: animal.description ? animal.description : null,
      photoUrl: animal.photoUrl ? animal.photoUrl.trim() : null,
      status: animal.status,
      vaccinated: animal.vaccinated,
      neutered: animal.neutered,
      guardian: { id: animal.guardian?.id }
    };
  }
}

export class SolicitacaoAdocao {
  id!: number;
  animal: any;
  applicant: any;
  message!: string;
  status = 'PENDENTE';
  date!: string;

  constructor(animal_id?: number, applicant_id?: number) {
    this.animal = { id: animal_id };
    this.applicant = { id: applicant_id };
  }

  // O status e a data são definidos pela API no momento do cadastro.
  static toJson(solicitacao: SolicitacaoAdocao): any {
    return {
      animal: { id: solicitacao.animal?.id },
      applicant: { id: solicitacao.applicant?.id },
      message: solicitacao.message
    };
  }
}
