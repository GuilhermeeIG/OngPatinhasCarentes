import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { IconComponent } from '../../shared/icon/icon.component';
import { AuthService } from '../../security/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    IconComponent
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {

  displayingMenu = false;

  private readonly typeLabels: any = {
    ADMIN: 'Administrador', PROTETOR: 'Protetor', ADOTANTE: 'Adotante'
  };

  constructor(
    private auth: AuthService,
    private router: Router
  ) { }

  get logado(): boolean {
    return this.auth.isLogged;
  }

  get podeGerenciarUsuarios(): boolean {
    return this.auth.hasPermission('ROLE_SEARCH_USER');
  }

  get userName(): string {
    return this.auth.userName;
  }

  get userTypeLabel(): string {
    return this.typeLabels[this.auth.userType] ?? this.auth.userType;
  }

  get inicial(): string {
    return (this.auth.userName || '?').charAt(0).toUpperCase();
  }

  logout(): void {
    this.displayingMenu = false;
    this.auth.logout()
      .then(() => this.router.navigate(['/login']));
  }
}
