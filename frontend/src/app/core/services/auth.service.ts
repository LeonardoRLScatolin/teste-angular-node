import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, RegisterPayload, Role } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly tokenKey = 'auth_token';
  private readonly roleKey = 'auth_role';

  get token() {
    return localStorage.getItem(this.tokenKey);
  }

  get role(): Role | null {
    return localStorage.getItem(this.roleKey) as Role | null;
  }

  get isAuthenticated() {
    return !!this.token;
  }

  get isAdmin() {
    return this.role === 'admin';
  }

  get isGerente() {
    return this.role === 'gerente';
  }

  get isAdminOrGerente() {
    return this.isAdmin || this.isGerente;
  }

  login(credentials: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((res) => {
        localStorage.setItem(this.tokenKey, res.token);
        localStorage.setItem(this.roleKey, res.role);
      }),
    );
  }

  register(data: RegisterPayload) {
    return this.http.post<Omit<AuthResponse, 'token'>>(`${environment.apiUrl}/auth/register`, data);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.roleKey);
    this.router.navigate(['/auth/login']);
  }
}
