import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { ErrorHandlerService } from '../../core/error-handler.service';
import { SolicitacaoAdocao } from '../../core/model';
import { AuthService } from '../../security/auth.service';
import { SolicitacaoService } from '../../solicitacoes/solicitacao.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { AnimalService } from '../animal.service';

@Component({
  selector: 'app-animais-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    InputTextModule,
    PaginatorModule,
    SelectModule,
    ButtonModule,
    DialogModule,
    TextareaModule,
    TooltipModule,
    IconComponent
  ],
  templateUrl: './animais-list.component.html',
  styleUrl: './animais-list.component.css'
})
export class AnimaisListComponent implements OnInit {

  animais: any[] = [];

  // Paginação (feita pela API)
  readonly tamanhoPagina = 12;
  paginaAtual = 0;
  totalAnimais = 0;
  carregando = false;

  filtroNome = '';
  filtroEspecie: string | null = null;
  filtroPorte: string | null = null;
  filtroStatus: string | null = null;

  especies = [
    { label: 'Cachorro', value: 'CACHORRO' },
    { label: 'Gato', value: 'GATO' },
    { label: 'Ave', value: 'AVE' },
    { label: 'Outro', value: 'OUTRO' }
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

  // Fotos que falharam ao carregar (link quebrado): voltam a mostrar o emoji da espécie
  fotosComErro = new Set<number>();

  // Diálogo de solicitação de adoção
  exibindoAdocao = false;
  animalSelecionado: any;
  mensagemAdocao = '';

  private readonly especieLabels: any = { CACHORRO: 'Cachorro', GATO: 'Gato', AVE: 'Ave', OUTRO: 'Outro' };
  private readonly porteLabels: any = { PEQUENO: 'Pequeno', MEDIO: 'Médio', GRANDE: 'Grande' };
  private readonly statusLabels: any = { DISPONIVEL: 'Disponível', EM_PROCESSO: 'Em processo', ADOTADO: 'Adotado' };

  constructor(
    private animalService: AnimalService,
    private solicitacaoService: SolicitacaoService,
    private auth: AuthService,
    private confirmation: ConfirmationService,
    private messageService: MessageService,
    private errorHandler: ErrorHandlerService,
    private title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('AdotaPet - Animais para adoção');
    this.list();
  }

  list(): void {
    this.carregando = true;
    this.animalService.list({
        nome: this.filtroNome,
        especie: this.filtroEspecie,
        porte: this.filtroPorte,
        status: this.filtroStatus
      }, this.paginaAtual, this.tamanhoPagina)
      .then(result => {
        // Se a última página ficou vazia (ex.: após excluir), volta uma página
        if (result.content.length === 0 && this.paginaAtual > 0) {
          this.paginaAtual = Math.max(result.totalPages - 1, 0);
          this.list();
          return;
        }
        this.animais = result.content;
        this.totalAnimais = result.totalElements;
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => this.carregando = false);
  }

  // Nova busca com os filtros atuais, sempre a partir da primeira página
  filtrar(): void {
    this.paginaAtual = 0;
    this.list();
  }

  mudarPagina(event: PaginatorState): void {
    this.paginaAtual = event.page ?? 0;
    this.list();
    document.getElementById('conteudo')?.focus();
  }

  limpar(): void {
    this.filtroNome = '';
    this.filtroEspecie = null;
    this.filtroPorte = null;
    this.filtroStatus = null;
    this.filtrar();
  }

  get logado(): boolean {
    return this.auth.isLogged;
  }

  podeCadastrar(): boolean {
    return this.auth.hasPermission('ROLE_REGISTER_ANIMAL');
  }

  podeAdotar(animal: any): boolean {
    return this.auth.hasPermission('ROLE_REGISTER_ADOPTION')
      && animal.status === 'DISPONIVEL';
  }

  // O administrador gerencia qualquer animal; o protetor, apenas os seus
  podeEditar(animal: any): boolean {
    if (!this.auth.hasPermission('ROLE_REGISTER_ANIMAL')) {
      return false;
    }
    return this.auth.userType === 'ADMIN' || animal.guardian?.id === this.auth.userId;
  }

  podeExcluir(animal: any): boolean {
    return this.podeEditar(animal) && this.auth.hasPermission('ROLE_REMOVE_ANIMAL');
  }

  abrirAdocao(animal: any): void {
    this.animalSelecionado = animal;
    this.mensagemAdocao = '';
    this.exibindoAdocao = true;
  }

  solicitarAdocao(): void {
    const solicitacao = new SolicitacaoAdocao(this.animalSelecionado.id, this.auth.userId);
    solicitacao.message = this.mensagemAdocao;

    this.solicitacaoService.add(solicitacao)
      .then(() => {
        this.exibindoAdocao = false;
        this.messageService.add({ severity: 'success', detail: 'Solicitação enviada com sucesso!' });
        this.list();
      })
      .catch(error => this.errorHandler.handle(error));
  }

  confirmRemoval(animal: any): void {
    // Ao fechar o diálogo sem confirmar, o foco volta ao botão que o abriu
    const gatilho = document.activeElement as HTMLElement | null;
    this.confirmation.confirm({
      message: `Tem certeza que deseja excluir ${animal.name}?`,
      accept: () => {
        this.delete(animal);
      },
      reject: () => gatilho?.focus()
    });
  }

  delete(animal: any): void {
    this.animalService.delete(animal.id)
      .then(() => {
        this.list();
        this.messageService.add({ severity: 'success', detail: 'Animal excluído com sucesso!' });
        // O botão que tinha o foco saiu da tela junto com o card
        document.getElementById('conteudo')?.focus();
      })
      .catch(error => this.errorHandler.handle(error));
  }

  especieLabel(species: string): string {
    return this.especieLabels[species] ?? species;
  }

  porteLabel(size: string): string {
    return this.porteLabels[size] ?? size;
  }

  statusLabel(status: string): string {
    return this.statusLabels[status] ?? status;
  }

  statusClass(status: string): string {
    if (status === 'DISPONIVEL') { return 'badge--ok'; }
    if (status === 'EM_PROCESSO') { return 'badge--warn'; }
    return 'badge--muted';
  }
}
