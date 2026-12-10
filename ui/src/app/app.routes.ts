import { Routes } from '@angular/router';
import { AnimaisListComponent } from './animais/animais-list/animais-list.component';
import { AnimalRegisterComponent } from './animais/animal-register/animal-register.component';
import { NotFoundComponent } from './core/not-found/not-found.component';
import { authGuard } from './security/auth.guard';
import { LoginFormComponent } from './security/login-form/login-form.component';
import { SolicitacoesListComponent } from './solicitacoes/solicitacoes-list/solicitacoes-list.component';
import { UsuariosListComponent } from './usuarios/usuarios-list/usuarios-list.component';
import { UsuarioRegisterComponent } from './usuarios/usuario-register/usuario-register.component';

export const routes: Routes = [
  { path: '', redirectTo: 'animais', pathMatch: 'full' },

  { path: 'login', component: LoginFormComponent },
  { path: 'usuarios/novo', component: UsuarioRegisterComponent },
  {
    path: 'usuarios', component: UsuariosListComponent,
    canActivate: [authGuard], data: { permission: 'ROLE_SEARCH_USER' }
  },

  // Página principal: vitrine pública de animais
  { path: 'animais', component: AnimaisListComponent },

  {
    path: 'animais/novo', component: AnimalRegisterComponent,
    canActivate: [authGuard], data: { permission: 'ROLE_REGISTER_ANIMAL' }
  },
  {
    path: 'animais/:id', component: AnimalRegisterComponent,
    canActivate: [authGuard], data: { permission: 'ROLE_REGISTER_ANIMAL' }
  },
  {
    path: 'solicitacoes', component: SolicitacoesListComponent,
    canActivate: [authGuard], data: { permission: 'ROLE_SEARCH_ADOPTION' }
  },

  // Qualquer endereço desconhecido cai na página "não encontrada"
  { path: '**', component: NotFoundComponent }
];
