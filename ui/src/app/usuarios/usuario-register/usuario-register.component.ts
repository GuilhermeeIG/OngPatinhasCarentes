import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, RouterModule } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ErrorHandlerService } from '../../core/error-handler.service';
import { Usuario } from '../../core/model';
import { showErrorsAndFocusFirst } from '../../shared/form-utils';
import { IconComponent } from '../../shared/icon/icon.component';
import { MessageComponent } from '../../shared/message/message.component';
import { UsuarioService } from '../usuario.service';

@Component({
  selector: 'app-usuario-register',
  standalone: true,
  imports: [
    FormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    RouterModule,
    MessageComponent,
    IconComponent
  ],
  templateUrl: './usuario-register.component.html',
  styleUrl: './usuario-register.component.css'
})
export class UsuarioRegisterComponent implements OnInit {

  usuario = new Usuario();

  types = [
    { label: 'Adotante - quero adotar um animal', value: 'ADOTANTE' },
    { label: 'Protetor - cuido de animais para adoção', value: 'PROTETOR' }
  ];

  constructor(
    private usuarioService: UsuarioService,
    private errorHandler: ErrorHandlerService,
    private messageService: MessageService,
    private router: Router,
    private title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('AdotaPet - Cadastro de Usuário');
  }

  save(usuarioForm: NgForm, formElement: HTMLElement): void {
    if (usuarioForm.invalid) {
      showErrorsAndFocusFirst(usuarioForm, formElement);
      return;
    }
    this.usuarioService.add(this.usuario)
      .then(() => {
        this.messageService.add({ severity: 'success', detail: 'Usuário cadastrado com sucesso!' });
        usuarioForm.reset();
        this.usuario = new Usuario();
        this.router.navigate(['/login']);
      })
      .catch(error => this.errorHandler.handle(error));
  }
}
