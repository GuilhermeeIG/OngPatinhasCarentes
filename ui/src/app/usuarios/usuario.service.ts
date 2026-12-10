import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import { Usuario } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  usuariosUrl = `${environment.apiUrl}/usuarios`;

  constructor(private http: HttpClient) { }

  // Cadastro público de novos usuários (adotantes e protetores)
  async add(usuario: Usuario): Promise<Usuario> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = Usuario.toJson(usuario);
    return await firstValueFrom(this.http.post<Usuario>(this.usuariosUrl, body, { headers }));
  }

  // A partir daqui: gestão de usuários (administrador)

  async list(): Promise<any[]> {
    return await firstValueFrom(this.http.get<any[]>(this.usuariosUrl));
  }

  async updateActive(id: number, active: boolean): Promise<void> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    await firstValueFrom(
      this.http.put(`${this.usuariosUrl}/${id}/active`, active, { headers }));
  }

  async delete(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.usuariosUrl}/${id}`));
  }
}
