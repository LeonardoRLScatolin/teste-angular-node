import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => http.verify());

  it('should login and store token + role', () => {
    const mock = { id: '1', name: 'Test', email: 'test@test.com', role: 'admin', token: 'jwt-token' };
    service.login({ email: 'test@test.com', password: 'pass' }).subscribe();
    const req = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush(mock);
    expect(service.token).toBe('jwt-token');
    expect(service.role).toBe('admin');
    expect(service.isAdmin).toBeTruthy();
  });

  it('should register without storing token', () => {
    const mock = { id: '1', name: 'Test', email: 'test@test.com', role: 'user' };
    service
      .register({
        name: 'Test',
        email: 'test@test.com',
        password: 'pass',
        phone: '11999999999',
        street: 'Rua',
        number: '1',
        city: 'SP',
      })
      .subscribe();
    const req = http.expectOne(`${environment.apiUrl}/auth/register`);
    req.flush(mock);
    expect(service.token).toBeNull();
  });

  it('should return isAuthenticated based on token', () => {
    expect(service.isAuthenticated).toBeFalsy();
    localStorage.setItem('auth_token', 'test');
    expect(service.isAuthenticated).toBeTruthy();
  });

  it('should clear token and role on logout', () => {
    localStorage.setItem('auth_token', 'test');
    localStorage.setItem('auth_role', 'admin');
    service.logout();
    expect(service.token).toBeNull();
    expect(service.role).toBeNull();
  });

  it('should detect role correctly', () => {
    localStorage.setItem('auth_role', 'gerente');
    expect(service.isGerente).toBeTruthy();
    expect(service.isAdmin).toBeFalsy();
    expect(service.isAdminOrGerente).toBeTruthy();
  });
});
