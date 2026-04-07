import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ActivityService } from '../services/activity.service';
import { Activity, AssignableUser } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-activity-form',
  imports: [ReactiveFormsModule, NzFormModule, NzInputModule, NzDatePickerModule, NzButtonModule, NzSelectModule],
  template: `
    <form nz-form [formGroup]="form" nzLayout="vertical">
      @if (users.length > 1) {
        <nz-form-item>
          <nz-form-label nzRequired>Responsável</nz-form-label>
          <nz-form-control nzErrorTip="Obrigatório">
            <nz-select formControlName="userId" nzShowSearch nzPlaceHolder="Selecione o responsável">
              @for (u of users; track u.id) {
                <nz-option [nzValue]="u.id" [nzLabel]="u.name" />
              }
            </nz-select>
          </nz-form-control>
        </nz-form-item>
      }
      <nz-form-item>
        <nz-form-label nzRequired>Nome</nz-form-label>
        <nz-form-control nzErrorTip="Obrigatório">
          <input nz-input formControlName="name" />
        </nz-form-control>
      </nz-form-item>
      <nz-form-item>
        <nz-form-label nzRequired>Descrição</nz-form-label>
        <nz-form-control nzErrorTip="Obrigatório">
          <textarea nz-input formControlName="description" [nzAutosize]="{ minRows: 3 }"></textarea>
        </nz-form-control>
      </nz-form-item>
      <div class="row">
        <div class="col-md-6">
          <nz-form-item>
            <nz-form-label nzRequired>Data de Início</nz-form-label>
            <nz-form-control nzErrorTip="Obrigatório">
              <nz-date-picker formControlName="startDate" nzFormat="dd/MM/yyyy" class="w-100" />
            </nz-form-control>
          </nz-form-item>
        </div>
        <div class="col-md-6">
          <nz-form-item>
            <nz-form-label nzRequired>Data de Término</nz-form-label>
            <nz-form-control nzErrorTip="Obrigatório">
              <nz-date-picker formControlName="endDate" nzFormat="dd/MM/yyyy" class="w-100" />
            </nz-form-control>
          </nz-form-item>
        </div>
      </div>
      <div class="text-end">
        <button nz-button nzType="default" class="me-2" (click)="modalRef.close()">Cancelar</button>
        <button nz-button nzType="primary" [nzLoading]="loading" (click)="submit()">Salvar</button>
      </div>
    </form>
  `,
})
export class ActivityForm implements OnInit {
  private fb = inject(FormBuilder);
  protected modalRef = inject(NzModalRef);
  private activityService = inject(ActivityService);
  private message = inject(NzMessageService);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  readonly data = inject(NZ_MODAL_DATA) as { activity?: Activity };

  form = this.fb.group({
    userId: ['', Validators.required],
    name: ['', Validators.required],
    description: ['', Validators.required],
    startDate: [null as Date | null, Validators.required],
    endDate: [null as Date | null, Validators.required],
  });
  users: AssignableUser[] = [];
  loading = false;

  ngOnInit() {
    this.activityService.assignableUsers().subscribe((users) => {
      this.users = users;
      if (users.length === 1) this.form.patchValue({ userId: users[0].id });
      this.cdr.detectChanges();
    });

    if (this.data?.activity) {
      this.form.patchValue({
        ...this.data.activity,
        startDate: new Date(this.data.activity.startDate),
        endDate: new Date(this.data.activity.endDate),
      });
    }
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
    const v = this.form.getRawValue();
    const payload = {
      userId: v.userId!,
      name: v.name!,
      description: v.description!,
      startDate: v.startDate!.toISOString(),
      endDate: v.endDate!.toISOString(),
    };
    const req$ = this.data?.activity
      ? this.activityService.update(this.data.activity.id, payload)
      : this.activityService.create(payload);

    req$.subscribe({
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
