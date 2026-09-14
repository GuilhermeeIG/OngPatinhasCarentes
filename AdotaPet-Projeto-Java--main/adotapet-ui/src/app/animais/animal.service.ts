import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Animal } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class AnimalService {

  animaisUrl = 'http://localhost:8080/animais';

  constructor(private http: HttpClient) { }

  // Vitrine pública: não exige autenticação
  async list(): Promise<any> {
    return await firstValueFrom(this.http.get(this.animaisUrl));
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
