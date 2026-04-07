import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Paginated, UserModel } from '../../../core/models';

export interface UserFilters {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/users`;

  findAll = (page = 1, limit = 10, filters: UserFilters = {}) => {
    let params = new HttpParams().set('page', page).set('limit', limit);
    Object.entries(filters).forEach(([k, v]) => { if (v) params = params.set(k, v); });
    return this.http.get<Paginated<UserModel>>(this.url, { params });
  };

  findPending = (page = 1, limit = 10) =>
    this.http.get<Paginated<UserModel>>(`${this.url}/pending`, {
      params: new HttpParams().set('page', page).set('limit', limit),
    });

  findById = (id: string) => this.http.get<UserModel>(`${this.url}/${id}`);

  approve = (id: string, role: 'gerente' | 'user') =>
    this.http.patch<UserModel>(`${this.url}/${id}/approve`, { role });

  update = (id: string, data: Partial<UserModel>) =>
    this.http.put<UserModel>(`${this.url}/${id}`, data);
}
