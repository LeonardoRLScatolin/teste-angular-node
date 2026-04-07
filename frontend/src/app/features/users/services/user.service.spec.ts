import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { environment } from '../../../../environments/environment';

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should fetch paginated users', () => {
    service.findAll(1, 10).subscribe((data) => {
      expect(data.rows.length).toBe(1);
      expect(data.count).toBe(1);
    });
    const req = http.expectOne((r) => r.url === `${environment.apiUrl}/users`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('limit')).toBe('10');
    req.flush({ rows: [{ id: '1', name: 'Test' }], count: 1 });
  });

  it('should fetch paginated pending users', () => {
    service.findPending(1, 10).subscribe((data) => expect(data.count).toBe(1));
    const req = http.expectOne((r) => r.url === `${environment.apiUrl}/users/pending`);
    expect(req.request.method).toBe('GET');
    req.flush({ rows: [{ id: '1', name: 'Pending' }], count: 1 });
  });

  it('should approve a user', () => {
    service.approve('1', 'gerente').subscribe((data) => expect(data.role).toBe('gerente'));
    const req = http.expectOne(`${environment.apiUrl}/users/1/approve`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ role: 'gerente' });
    req.flush({ id: '1', role: 'gerente', status: 'active' });
  });

  it('should update a user', () => {
    service.update('1', { name: 'Updated' }).subscribe((data) => expect(data.name).toBe('Updated'));
    const req = http.expectOne(`${environment.apiUrl}/users/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({ id: '1', name: 'Updated' });
  });
});
