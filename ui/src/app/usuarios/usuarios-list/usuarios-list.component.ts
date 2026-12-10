import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ErrorHandlerService } from '../../core/error-handler.service';
import { AuthService } from '../../security/auth.service';
import { UsuarioService } from '../usuario.service';

@Component({
  selector: 'app-usuarios-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    SelectModule
  ],
  templateUrl: './usuarios-list.component.html',
  styleUrl: './usuarios-list.component.css'
})
export class UsuariosListComponent implements OnInit {

  usuarios: any[] = [];

  filtroTexto = '';
  filtroTipo: string | null = null;

  tipos = [
    { label: 'Administrador', value: 'ADMIN' },
    { label: 'Protetor', value: 'PROTETOR' },
    { label: 'Adotante', value: 'ADOTANTE' }
  ];

  private readonly tipoLabels: any = {
    ADMIN: 'Administrador', PROTETOR: 'Protetor', ADOTANTE: 'Adotante'
  };

  constructor(
    private usuarioService: UsuarioService,
    private auth: AuthService,
    private confirmation: ConfirmationService,
    private messageService: MessageService,
    private errorHandler: ErrorHandlerService,
    private title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('AdotaPet - Usuários');
    this.list();
  }

  list(): void {
    this.usuarioService.list()
      .then(result => this.usuarios = result)
      .catch(error => this.errorHandler.handle(error));
  }

  // Lista pequena e administrativa: a busca por nome/e-mail e tipo é feita aqui
  get usuariosFiltrados(): any[] {
    const texto = this.filtroTexto.trim().toLowerCase();
    return this.usuarios.filter(u =>
      (!this.filtroTipo || u.type === this.filtroTipo)
      && (!texto
        || u.name?.toLowerCase().includes(texto)
        || u.email?.toLowerCase().includes(texto)));
  }

  limpar(): void {
    this.filtroTexto = '';
    this.filtroTipo = null;
  }

  // O administrador não pode desativar nem excluir a própria conta por aqui
  ehProprio(usuario: any): boolean {
    return usuario.id === this.auth.userId;
  }

  podeAlterar(): boolean {
    return this.auth.hasPermission('ROLE_REGISTER_USER');
  }

  podeExcluir(): boolean {
    return this.auth.hasPermission('ROLE_REMOVE_USER');
  }

  alternarAtivo(usuario: any): void {
    const ativar = !usuario.active;
    this.usuarioService.updateActive(usuario.id, ativar)
      .then(() => {
        usuario.active = ativar;
        this.messageService.add({
          severity: 'success',
          detail: `${usuario.name} foi ${ativar ? 'ativado' : 'desativado'}.`
        });
      })
      .catch(error => this.errorHandler.handle(error));
  }

  confirmRemoval(usuario: any): void {
    // Ao fechar o diálogo sem confirmar, o foco volta ao botão que o abriu
    const gatilho = document.activeElement as HTMLElement | null;
    this.confirmation.confirm({
      message: `Tem certeza que deseja excluir ${usuario.name}? Essa ação não pode ser desfeita.`,
      accept: () => this.delete(usuario),
      reject: () => gatilho?.focus()
    });
  }

  delete(usuario: any): void {
    this.usuarioService.delete(usuario.id)
      .then(() => {
        this.usuarios = this.usuarios.filter(u => u.id !== usuario.id);
        this.messageService.add({ severity: 'success', detail: 'Usuário excluído com sucesso!' });
        document.getElementById('conteudo')?.focus();
      })
      .catch(error => this.errorHandler.handle(error));
  }

  tipoLabel(type: string): string {
    return this.tipoLabels[type] ?? type;
  }
}
