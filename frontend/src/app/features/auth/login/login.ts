import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageService } from 'ng-zorro-antd/message';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, NzFormModule, NzInputModule, NzButtonModule],
  template: `
    <div class="container d-flex justify-content-center align-items-center vh-100">
      <div class="col-md-4">
        <h2 class="text-center mb-4">Login</h2>
        <form nz-form [formGroup]="form" (ngSubmit)="submit()">
          <nz-form-item>
            <nz-form-label nzRequired>E-mail</nz-form-label>
            <nz-form-control nzErrorTip="E-mail inválido">
              <input nz-input formControlName="email" />
            </nz-form-control>
          </nz-form-item>
          <nz-form-item>
            <nz-form-label nzRequired>Senha</nz-form-label>
            <nz-form-control nzErrorTip="Campo obrigatório">
              <input nz-input type="password" formControlName="password" />
            </nz-form-control>
          </nz-form-item>
          <button nz-button nzType="primary" nzBlock [nzLoading]="loading">Entrar</button>
        </form>
        <p class="text-center mt-3">
          Não tem conta? <a routerLink="/auth/register">Cadastre-se</a>
        </p>
      </div>
    </div>
  `,
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private message = inject(NzMessageService);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  loading = false;

  submit() {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((c) => {
        c.markAsDirty();
        c.updateValueAndValidity();
      });
      return;
    }
    this.loading = true;
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.loading = false;
        const msg =
          err.status === 403
            ? 'Sua conta está pendente de aprovação'
            : err.error?.message || 'Erro ao fazer login';
        this.message.error(msg);
      },
    });
  }
}
