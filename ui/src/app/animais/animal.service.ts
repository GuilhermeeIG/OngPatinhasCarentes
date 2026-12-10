import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import { Animal } from '../core/model';

export interface AnimalFiltro {
  nome?: string;
  especie?: string | null;
  porte?: string | null;
  status?: string | null;
}

export interface PaginaAnimais {
  content: any[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class AnimalService {

  animaisUrl = `${environment.apiUrl}/animais`;

  constructor(private http: HttpClient) { }

  // Vitrine pública: não exige autenticação. Filtro e paginação são feitos na API.
  async list(filtro: AnimalFiltro = {}, page = 0, pageSize = 12): Promise<PaginaAnimais> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    const nome = filtro.nome?.trim();
    if (nome) { params = params.set('name', nome); }
    if (filtro.especie) { params = params.set('species', filtro.especie); }
    if (filtro.porte) { params = params.set('size', filtro.porte); }
    if (filtro.status) { params = params.set('status', filtro.status); }
    return await firstValueFrom(this.http.get<PaginaAnimais>(this.animaisUrl, { params }));
  }

  async findById(id: number): Promise<Animal> {
    return await firstValueFrom(this.http.get<Animal>(`${this.animaisUrl}/${id}`));
  }

  async add(animal: Animal): Promise<Animal> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = Animal.toJson(animal);
    return await firstValueFrom(this.http.post<Animal>(this.animaisUrl, body, { headers }));
  }

  async update(animal: Animal): Promise<Animal> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = Animal.toJson(animal);
    return await firstValueFrom(
      this.http.put<Animal>(`${this.animaisUrl}/${animal.id}`, body, { headers }));
  }

  async delete(id: number): Promise<any> {
    await firstValueFrom(this.http.delete(`${this.animaisUrl}/${id}`));
    return null;
  }
}
