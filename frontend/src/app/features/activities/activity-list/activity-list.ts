import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ActivityService } from '../services/activity.service';
import { ActivityForm } from '../activity-form/activity-form';
import { Activity, AssignableUser } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-activity-list',
  imports: [FormsModule, NzTableModule, NzButtonModule, NzPopconfirmModule, NzSelectModule, DatePipe],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4>Atividades</h4>
      <button nz-button nzType="primary" (click)="openForm()">Novo</button>
    </div>
    @if (showUser) {
      <div class="row g-2 mb-3">
        <div class="col-md-4">
          <nz-select
            [(ngModel)]="filterUserId"
            (ngModelChange)="load()"
            nzPlaceHolder="Filtrar por responsável"
            nzAllowClear
            nzShowSearch
            style="width: 100%"
          >
            @for (u of assignableUsers; track u.id) {
              <nz-option [nzValue]="u.id" [nzLabel]="u.name" />
            }
          </nz-select>
        </div>
      </div>
    }
    <nz-table #table [nzData]="activities" nzBordered [nzLoading]="loading" nzSize="middle">
      <thead>
        <tr>
          <th>Nome</th>
          <th>Descrição</th>
          @if (showUser) { <th>Responsável</th> }
          <th>Início</th>
          <th>Término</th>
          <th>Criação</th>
          <th nzWidth="180px">Ações</th>
        </tr>
      </thead>
      <tbody>
        @for (a of table.data; track a.id) {
          <tr>
            <td>{{ a.name }}</td>
            <td>{{ a.description }}</td>
            @if (showUser) { <td>{{ a.User?.name }}</td> }
            <td>{{ a.startDate | date: 'dd/MM/yyyy' }}</td>
            <td>{{ a.endDate | date: 'dd/MM/yyyy' }}</td>
            <td>{{ a.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
            <td>
              <button nz-button nzType="link" (click)="openForm(a)">Editar</button>
              <button nz-button nzType="link" nzDanger nz-popconfirm
                nzPopconfirmTitle="Excluir esta atividade?" (nzOnConfirm)="remove(a.id)">
                Excluir
              </button>
            </td>
          </tr>
        }
      </tbody>
    </nz-table>
  `,
})
export class ActivityList implements OnInit {
  private activityService = inject(ActivityService);
  private modal = inject(NzModalService);
  private message = inject(NzMessageService);
  private cdr = inject(ChangeDetectorRef);
  private auth = inject(AuthService);

  activities: Activity[] = [];
  assignableUsers: AssignableUser[] = [];
  loading = false;
  showUser = this.auth.isAdminOrGerente;
  filterUserId?: string;

  ngOnInit() {
    if (this.showUser) {
      this.activityService.assignableUsers().subscribe((users) => {
        this.assignableUsers = users;
        this.cdr.detectChanges();
      });
    }
    this.load();
  }

  load() {
    this.loading = true;
    this.cdr.detectChanges();
    this.activityService.findAll(this.filterUserId).subscribe({
      next: (data) => {
        this.activities = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  openForm(activity?: Activity) {
    this.modal
      .create({
        nzTitle: activity ? 'Editar Atividade' : 'Nova Atividade',
        nzContent: ActivityForm,
        nzData: { activity },
        nzFooter: null,
        nzWidth: 600,
      })
      .afterClose.subscribe((saved) => saved && this.load());
  }

  remove(id: string) {
    this.activityService.remove(id).subscribe({
      next: () => {
        this.message.success('Removido!');
        this.load();
      },
      error: () => this.message.error('Erro ao remover'),
    });
  }
}
