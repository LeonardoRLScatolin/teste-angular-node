import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UserService } from '../services/user.service';
import { UserModel } from '../../../core/models';

@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule, NzFormModule, NzInputModule, NzButtonModule],
  template: `
    <form nz-form [formGroup]="form" nzLayout="vertical">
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
      <div class="text-end">
        <button nz-button nzType="default" class="me-2" (click)="modalRef.close()">Cancelar</button>
        <button nz-button nzType="primary" [nzLoading]="loading" (click)="submit()">Salvar</button>
      </div>
    </form>
  `,
})
export class UserForm implements OnInit {
  private fb = inject(FormBuilder);
  protected modalRef = inject(NzModalRef);
  private userService = inject(UserService);
  private message = inject(NzMessageService);
  readonly data = inject(NZ_MODAL_DATA) as { user: UserModel };

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    phone: ['', Validators.required],
    street: ['', Validators.required],
    number: ['', Validators.required],
    complement: [''],
    city: ['', Validators.required],
  });
  loading = false;

  ngOnInit() {
    if (this.data?.user) this.form.patchValue(this.data.user);
  }

  submit() {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((c) => {
        c.markAsDirty();
        c.updateValueAndValidity();
      });
      return;
    }
    this.loading = true;
    this.userService.update(this.data.user.id, this.form.getRawValue()).subscribe({
      next: () => {
        this.message.success('Salvo!');
        this.modalRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        this.message.error(err.error?.message || 'Erro ao salvar');
      },
    });
  }
}
