import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideAnimationsAsync(),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should have invalid form initially', () => expect(component.form.valid).toBeFalsy());

  it('should reject invalid email', () => {
    component.form.patchValue({ email: 'invalid', password: 'test' });
    expect(component.form.valid).toBeFalsy();
  });

  it('should accept valid data', () => {
    component.form.patchValue({ email: 'test@test.com', password: 'test' });
    expect(component.form.valid).toBeTruthy();
  });
});
