import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivityService } from './activity.service';
import { environment } from '../../../../environments/environment';

describe('ActivityService', () => {
  let service: ActivityService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ActivityService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should fetch all activities', () => {
    service.findAll().subscribe((data) => expect(data.length).toBe(1));
    const req = http.expectOne(`${environment.apiUrl}/activities`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: '1', name: 'Task' }]);
  });

  it('should create an activity', () => {
    const payload = { userId: 'u1', name: 'Task', description: 'Desc', startDate: '2025-01-01', endDate: '2025-01-31' };
    service.create(payload).subscribe();
    const req = http.expectOne(`${environment.apiUrl}/activities`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.userId).toBe('u1');
    req.flush({ id: '1', ...payload });
  });

  it('should update an activity', () => {
    service.update('1', { name: 'Updated' }).subscribe();
    const req = http.expectOne(`${environment.apiUrl}/activities/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({ id: '1', name: 'Updated' });
  });

  it('should delete an activity', () => {
    service.remove('1').subscribe();
    const req = http.expectOne(`${environment.apiUrl}/activities/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should fetch assignable users', () => {
    service.assignableUsers().subscribe((data) => expect(data.length).toBe(2));
    const req = http.expectOne(`${environment.apiUrl}/activities/assignable-users`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: '1', name: 'User 1' }, { id: '2', name: 'User 2' }]);
  });
});
