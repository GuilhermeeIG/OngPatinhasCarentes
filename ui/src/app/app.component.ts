import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { Component, ElementRef, LOCALE_ID, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { filter } from 'rxjs';
import { NavbarComponent } from './core/navbar/navbar.component';

registerLocaleData(localePt);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    ToastModule,
    ConfirmDialogModule,
    ButtonModule
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'adotapet-ui';

  @ViewChild('conteudo', { static: true }) conteudo!: ElementRef<HTMLElement>;

  constructor(router: Router) {
    // Numa SPA o navegador não move o foco ao trocar de página: leva o foco ao conteúdo
    // (a partir da segunda navegação) para teclado e leitor de tela começarem na página nova.
    router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        if (this.primeiraNavegacao) {
          this.primeiraNavegacao = false;
          return;
        }
        this.conteudo?.nativeElement.focus({ preventScroll: true });
      });
  }

  private primeiraNavegacao = true;

  // href="#conteudo" com <base href="/"> faria o roteador sair da página atual
  irParaConteudo(event: Event): void {
    event.preventDefault();
    this.conteudo.nativeElement.focus();
  }
}
