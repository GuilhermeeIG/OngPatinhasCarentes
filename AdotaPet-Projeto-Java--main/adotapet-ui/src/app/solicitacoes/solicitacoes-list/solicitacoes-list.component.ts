import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { ErrorHandlerService } from '../../core/error-handler.service';
import { AuthService } from '../../security/auth.service';
import { SolicitacaoService } from '../solicitacao.service';

@Component({
  selector: 'app-solicitacoes-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableModule,
    ButtonModule,
    SelectModule,
    TooltipModule
  ],
  templateUrl: './solicitacoes-list.component.html',
  styleUrl: './solicitacoes-list.component.css'
})
export class SolicitacoesListComponent implements OnInit {

  solicitacoes: any[] = [];

  status = [
    { label: 'Pendente', value: 'PENDENTE' },
    { label: 'Aprovada', value: 'APROVADA' },
    { label: 'Recusada', value: 'RECUSADA' },
    { label: 'Cancelada', value: 'CANCELADA' },
    { label: 'Concluída', value: 'CONCLUIDA' }
  ];

  private readonly statusLabels: any = {
    PENDENTE: 'Pendente', APROVADA: 'Aprovada', RECUSADA: 'Recusada',
    CANCELADA: 'Cancelada', CONCLUIDA: 'Concluída'
  };

  constructor(
    private solicitacaoService: SolicitacaoService,
    private auth: AuthService,
    private confirmation: ConfirmationService,
    private messageService: MessageService,
    private errorHandler: ErrorHandlerService,
    private title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('AdotaPet - Solicitações de adoção');
    this.list();
  }

  list(): void {
    this.solicitacaoService.list()
      .then(result => {
        // O adotante enxerga apenas as próprias solicitações
        this.solicitacoes = this.podeGerenciar()
          ? result
          : result.filter((s: any) => s.applicant?.id === this.auth.userId);
      })
      .catch(error => this.errorHandler.handle(error));
  }

  podeGerenciar(): boolean {
    return this.auth.hasPermission('ROLE_MANAGE_ADOPTION');
  }

  podeCancelar(solicitacao: any): boolean {
    return this.auth.hasPermission('ROLE_REMOVE_ADOPTION')
      && solicitacao.applicant?.id === this.auth.userId
      && ['PENDENTE', 'APROVADA'].includes(solicitacao.status);
  }

  alterarStatus(solicitacao: any, novoStatus: string): void {
    this.solicitacaoService.updateStatus(solicitacao.id, novoStatus)
      .then(() => {
        this.messageService.add({ severity: 'success', detail: 'Status atualizado com sucesso!' });
        this.list();
      })
      .catch(error => {
        this.errorHandler.handle(error);
        this.list();
      });
  }

  confirmRemoval(solicitacao: any): void {
    this.confirmation.confirm({
      message: 'Tem certeza que deseja cancelar esta solicitação?',
      accept: () => {
        this.delete(solicitacao);
      }
    });
  }

  delete(solicitacao: any): void {
    this.solicitacaoService.delete(solicitacao.id)
      .then(() => {
        this.list();
        this.messageService.add({ severity: 'success', detail: 'Solicitação cancelada com sucesso!' });
      })
      .catch(error => this.errorHandler.handle(error));
  }

  statusLabel(status: string): string {
    return this.statusLabels[status] ?? status;
  }

  statusClass(status: string): string {
    const classes: any = {
      PENDENTE: 'badge--warn', APROVADA: 'badge--info', RECUSADA: 'badge--danger',
      CANCELADA: 'badge--muted', CONCLUIDA: 'badge--ok'
    };
    return classes[status] ?? '';
  }
}
