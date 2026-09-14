import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { ErrorHandlerService } from '../../core/error-handler.service';
import { SolicitacaoAdocao } from '../../core/model';
import { AuthService } from '../../security/auth.service';
import { SolicitacaoService } from '../../solicitacoes/solicitacao.service';
import { AnimalService } from '../animal.service';

@Component({
  selector: 'app-animais-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    InputTextModule,
    SelectModule,
    ButtonModule,
    DialogModule,
    TextareaModule,
    TooltipModule
  ],
  templateUrl: './animais-list.component.html',
  styleUrl: './animais-list.component.css'
})
export class AnimaisListComponent implements OnInit {

  animais: any[] = [];
  animaisFiltrados: any[] = [];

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

  // Diálogo de solicitação de adoção
  exibindoAdocao = false;
  animalSelecionado: any;
  mensagemAdocao = '';

  private readonly emojis: any = { CACHORRO: '🐶', GATO: '🐱', AVE: '🐦', OUTRO: '🐾' };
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
    this.animalService.list()
      .then(result => {
        this.animais = result;
        this.filtrar();
      })
      .catch(error => this.errorHandler.handle(error));
  }

  // A API devolve todos os animais; o filtro é aplicado no cliente
  filtrar(): void {
    const nome = this.filtroNome.trim().toLowerCase();
    this.animaisFiltrados = this.animais.filter(animal =>
      (!nome || String(animal.name ?? '').toLowerCase().includes(nome))
      && (!this.filtroEspecie || animal.species === this.filtroEspecie)
      && (!this.filtroPorte || animal.size === this.filtroPorte)
      && (!this.filtroStatus || animal.status === this.filtroStatus));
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
    this.confirmation.confirm({
      message: `Tem certeza que deseja excluir ${animal.name}?`,
      accept: () => {
        this.delete(animal);
      }
    });
  }

  delete(animal: any): void {
    this.animalService.delete(animal.id)
      .then(() => {
        this.list();
        this.messageService.add({ severity: 'success', detail: 'Animal excluído com sucesso!' });
      })
      .catch(error => this.errorHandler.handle(error));
  }

  emoji(species: string): string {
    return this.emojis[species] ?? '🐾';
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
