import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ErrorHandlerService } from '../../core/error-handler.service';
import { Animal } from '../../core/model';
import { AuthService } from '../../security/auth.service';
import { showErrorsAndFocusFirst } from '../../shared/form-utils';
import { MessageComponent } from '../../shared/message/message.component';
import { AnimalService } from '../animal.service';

@Component({
  selector: 'app-animal-register',
  standalone: true,
  imports: [
    FormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    TextareaModule,
    CheckboxModule,
    RouterModule,
    MessageComponent
  ],
  templateUrl: './animal-register.component.html',
  styleUrl: './animal-register.component.css'
})
export class AnimalRegisterComponent implements OnInit {

  animal: Animal;

  especies = [
    { label: 'Cachorro', value: 'CACHORRO' },
    { label: 'Gato', value: 'GATO' },
    { label: 'Ave', value: 'AVE' },
    { label: 'Outro', value: 'OUTRO' }
  ];

  generos = [
    { label: 'Macho', value: 'MACHO' },
    { label: 'Fêmea', value: 'FEMEA' }
  ];

  portes = [
    { label: 'Pequeno', value: 'PEQUENO' },
    { label: 'Médio', value: 'MEDIO' },
    { label: 'Grande', value: 'GRANDE' }
  ];

  situacoes = [
    { label: 'Disponível', value: 'DISPONIVEL' },
    { label: 'Em processo', value: 'EM_PROCESSO' },
    { label: 'Adotado', value: 'ADOTADO' }
  ];

  constructor(
    private animalService: AnimalService,
    private auth: AuthService,
    private errorHandler: ErrorHandlerService,
    private messageService: MessageService,
    private route: ActivatedRoute,
    private router: Router,
    private title: Title
  ) {
    this.animal = new Animal(this.auth.userId);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id && id !== 'novo') {
      this.loadAnimal(id);
    } else {
      this.title.setTitle('AdotaPet - Novo Animal');
    }
  }

  get editing(): boolean {
    return Boolean(this.animal.id);
  }

  loadAnimal(id: number): void {
    this.animalService.findById(id)
      .then(animal => {
        this.animal = animal;
        this.title.setTitle('AdotaPet - Edição de ' + animal.name);
      })
      .catch(error => this.errorHandler.handle(error));
  }

  save(animalForm: NgForm, formElement: HTMLElement): void {
    if (animalForm.invalid) {
      showErrorsAndFocusFirst(animalForm, formElement);
      return;
    }
    if (this.editing) {
      this.updateAnimal();
    } else {
      this.addAnimal();
    }
  }

  addAnimal(): void {
    // No cadastro, o responsável é o usuário logado
    this.animal.guardian = { id: this.auth.userId };

    this.animalService.add(this.animal)
      .then(animalAdded => {
        this.messageService.add({ severity: 'success', detail: 'Animal cadastrado com sucesso!' });
        this.router.navigate(['/animais', animalAdded.id]);
      })
      .catch(error => this.errorHandler.handle(error));
  }

  updateAnimal(): void {
    this.animalService.update(this.animal)
      .then(animal => {
        this.animal = animal;
        this.messageService.add({ severity: 'success', detail: 'Animal editado com sucesso!' });
      })
      .catch(error => this.errorHandler.handle(error));
  }

  new(animalForm: NgForm): void {
    this.animal = new Animal(this.auth.userId);
    animalForm.reset(this.animal);
    this.router.navigate(['/animais/novo']);
  }
}
