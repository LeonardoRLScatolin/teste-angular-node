import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageService } from 'ng-zorro-antd/message';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, NzFormModule, NzInputModule, NzButtonModule],
  template: `
    <div class="container d-flex justify-content-center align-items-center vh-100">
      <div class="col-md-6">
        <h2 class="text-center mb-4">Cadastro</h2>
        <form nz-form [formGroup]="form" nzLayout="vertical" (ngSubmit)="submit()">
          <div class="row">
            <div class="col-md-6">
              <nz-form-item>
                <nz-form-label nzRequired>Nome</nz-form-label>
                <nz-form-control nzErrorTip="Obrigatório">
                  <input nz-input formControlName="name" />
                </nz-form-control>
              </nz-form-item>
            </div>
            <div class="col-md-6">
              <nz-form-item>
                <nz-form-label nzRequired>Telefone</nz-form-label>
                <nz-form-control nzErrorTip="Obrigatório">
                  <input nz-input formControlName="phone" />
                </nz-form-control>
              </nz-form-item>
            </div>
          </div>
          <div class="row">
            <div class="col-md-6">
              <nz-form-item>
                <nz-form-label nzRequired>E-mail</nz-form-label>
                <nz-form-control nzErrorTip="E-mail inválido">
                  <input nz-input formControlName="email" />
                </nz-form-control>
              </nz-form-item>
            </div>
            <div class="col-md-6">
              <nz-form-item>
                <nz-form-label nzRequired>Senha</nz-form-label>
                <nz-form-control nzErrorTip="Mínimo 6 caracteres">
                  <input nz-input type="password" formControlName="password" />
                </nz-form-control>
              </nz-form-item>
            </div>
          </div>
          <div class="row">
            <div class="col-md-6">
              <nz-form-item>
                <nz-form-label nzRequired>Rua</nz-form-label>
                <nz-form-control nzErrorTip="Obrigatório">
                  <input nz-input formControlName="street" />
                </nz-form-control>
              </nz-form-item>
            </div>
            <div class="col-md-3">
              <nz-form-item>
                <nz-form-label nzRequired>Número</nz-form-label>
                <nz-form-control nzErrorTip="Obrigatório">
                  <input nz-input formControlName="number" />
                </nz-form-control>
              </nz-form-item>
            </div>
            <div class="col-md-3">
              <nz-form-item>
                <nz-form-label>Complemento</nz-form-label>
                <nz-form-control>
                  <input nz-input formControlName="complement" />
                </nz-form-control>
              </nz-form-item>
            </div>
          </div>
          <nz-form-item>
            <nz-form-label nzRequired>Cidade</nz-form-label>
            <nz-form-control nzErrorTip="Obrigatório">
              <input nz-input formControlName="city" />
            </nz-form-control>
          </nz-form-item>
          <button nz-button nzType="primary" nzBlock [nzLoading]="loading">Cadastrar</button>
        </form>
        <p class="text-center mt-3">
          Já tem conta? <a routerLink="/auth/login">Entrar</a>
        </p>
      </div>
    </div>
  `,
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private message = inject(NzMessageService);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    phone: ['', Validators.required],
    street: ['', Validators.required],
    number: ['', Validators.required],
    complement: [''],
    city: ['', Validators.required],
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
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.message.success('Cadastro realizado! Aguarde aprovação de um administrador.');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.loading = false;
        this.message.error(err.error?.message || 'Erro ao cadastrar');
      },
    });
  }
}
