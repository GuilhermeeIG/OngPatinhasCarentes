import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Usuario } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  usuariosUrl = 'http://localhost:8080/usuarios';

  constructor(private http: HttpClient) { }

  // Cadastro público de novos usuários (adotantes e protetores)
  async add(usuario: Usuario): Promise<Usuario> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = Usuario.toJson(usuario);
    return await firstValueFrom(this.http.post<Usuario>(this.usuariosUrl, body, { headers }));
  }
}
