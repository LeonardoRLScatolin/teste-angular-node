import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Activity, AssignableUser } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class ActivityService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/activities`;

  findAll = (filterUserId?: string) => {
    let params = new HttpParams();
    if (filterUserId) params = params.set('userId', filterUserId);
    return this.http.get<Activity[]>(this.url, { params });
  };

  findById = (id: string) => this.http.get<Activity>(`${this.url}/${id}`);
  create = (data: Omit<Activity, 'id' | 'createdAt' | 'User'>) => this.http.post<Activity>(this.url, data);
  update = (id: string, data: Partial<Activity>) => this.http.put<Activity>(`${this.url}/${id}`, data);
  remove = (id: string) => this.http.delete(`${this.url}/${id}`);
  assignableUsers = () => this.http.get<AssignableUser[]>(`${this.url}/assignable-users`);
}
