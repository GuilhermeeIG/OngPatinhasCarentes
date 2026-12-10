import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import { SolicitacaoAdocao } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class SolicitacaoService {

  solicitacoesUrl = `${environment.apiUrl}/solicitacoes-adocao`;

  constructor(private http: HttpClient) { }

  async list(): Promise<any> {
    return await firstValueFrom(this.http.get(this.solicitacoesUrl));
  }

  async add(solicitacao: SolicitacaoAdocao): Promise<SolicitacaoAdocao> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = SolicitacaoAdocao.toJson(solicitacao);
    return await firstValueFrom(
      this.http.post<SolicitacaoAdocao>(this.solicitacoesUrl, body, { headers }));
  }

  // A API espera o status como uma string JSON pura no corpo da requisição
  async updateStatus(id: number, status: string): Promise<SolicitacaoAdocao> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return await firstValueFrom(
      this.http.put<SolicitacaoAdocao>(
        `${this.solicitacoesUrl}/${id}/status`, JSON.stringify(status), { headers }));
  }

  async delete(id: number): Promise<any> {
    await firstValueFrom(this.http.delete(`${this.solicitacoesUrl}/${id}`));
    return null;
  }
}
