import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  oauthTokenUrl = `${environment.apiUrl}/auth/login`;
  logoutUrl = `${environment.apiUrl}/auth/logout`;

  jwtPayload: any;

  constructor(
    private http: HttpClient,
    private jwtHelper: JwtHelperService
  ) {
    this.loadToken();
  }

  async login(user: string, password: string): Promise<void> {
    const headers = new HttpHeaders()
      .append('Content-Type', 'application/json');

    const body = {
      'username': user,
      'password': password
    };

    try {
      const response: any = await firstValueFrom(
        this.http.post(this.oauthTokenUrl, body, { headers, withCredentials: true })
      );
      this.storeToken(response['accessToken']);
    } catch (response: any) {
      if (response.status === 400 || response.status === 401) {
        return Promise.reject('Usuário e/ou senha inválida!');
      }
      return Promise.reject(response);
    }
  }

  async logout(): Promise<void> {
    // Limpa o token na hora: a pessoa sai mesmo se a API demorar ou falhar.
    // O pedido à API (que apaga o cookie do refresh token) segue em segundo plano.
    this.clearAccessToken();
    firstValueFrom(
      this.http.post(this.logoutUrl, null, { withCredentials: true, responseType: 'text' })
    ).catch(() => { /* sem problema: o token local já foi apagado */ });
  }

  // Retorna true quando não há token ou quando ele já expirou
  isAccessTokenInvalid(): boolean {
    const token = localStorage.getItem('token');
    return !token || this.jwtHelper.isTokenExpired(token);
  }

  get isLogged(): boolean {
    return !this.isAccessTokenInvalid();
  }

  hasPermission(permission: string): boolean {
    return this.isLogged
      && this.jwtPayload
      && String(this.jwtPayload.authorities ?? '').split(' ').includes(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(permission => this.hasPermission(permission));
  }

  get userId(): number {
    return this.jwtPayload?.user_id;
  }

  get userName(): string {
    return this.jwtPayload?.name;
  }

  // ADMIN, PROTETOR ou ADOTANTE
  get userType(): string {
    return this.jwtPayload?.type;
  }

  clearAccessToken(): void {
    localStorage.removeItem('token');
    this.jwtPayload = null;
  }

  private storeToken(token: string): void {
    this.jwtPayload = this.jwtHelper.decodeToken(token);
    localStorage.setItem('token', token);
  }

  private loadToken(): void {
    const token = localStorage.getItem('token');
    if (token) {
      this.storeToken(token);
    }
  }
}
