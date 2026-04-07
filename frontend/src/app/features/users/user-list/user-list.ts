import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UserService, UserFilters } from '../services/user.service';
import { UserForm } from '../user-form/user-form';
import { UserModel } from '../../../core/models';

const ROLE_COLORS: Record<string, string> = { admin: 'red', gerente: 'blue', user: 'green' };

@Component({
  selector: 'app-user-list',
  imports: [FormsModule, NzTableModule, NzButtonModule, NzTagModule, NzPaginationModule, NzInputModule, NzSelectModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4>Usuários</h4>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-md-3">
        <input nz-input placeholder="Filtrar por nome" [(ngModel)]="filters.name" (ngModelChange)="onFilter()" />
      </div>
      <div class="col-md-3">
        <input nz-input placeholder="Filtrar por e-mail" [(ngModel)]="filters.email" (ngModelChange)="onFilter()" />
      </div>
      <div class="col-md-3">
        <input nz-input placeholder="Filtrar por telefone" [(ngModel)]="filters.phone" (ngModelChange)="onFilter()" />
      </div>
      <div class="col-md-3">
        <nz-select [(ngModel)]="filters.status" (ngModelChange)="onFilter()" nzPlaceHolder="Status" nzAllowClear style="width: 100%">
          <nz-option nzValue="active" nzLabel="Ativo" />
          <nz-option nzValue="pending" nzLabel="Pendente" />
        </nz-select>
      </div>
    </div>
    <nz-table #table nzBordered nzSize="middle" [nzData]="users" [nzLoading]="loading" [nzShowPagination]="false">
      <thead>
        <tr>
          <th>Nome</th>
          <th>E-mail</th>
          <th>Telefone</th>
          <th>Cidade</th>
          <th>Role</th>
          <th>Status</th>
          <th nzWidth="100px">Ações</th>
        </tr>
      </thead>
      <tbody>
        @for (u of table.data; track u.id) {
          <tr>
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.phone }}</td>
            <td>{{ u.city }}</td>
            <td><nz-tag [nzColor]="roleColor(u.role)">{{ u.role }}</nz-tag></td>
            <td><nz-tag [nzColor]="u.status === 'active' ? 'success' : 'warning'">{{ u.status }}</nz-tag></td>
            <td>
              <button nz-button nzType="link" nzSize="small" (click)="openForm(u)">Editar</button>
            </td>
          </tr>
        }
      </tbody>
    </nz-table>
    <div class="d-flex justify-content-end mt-3">
      <nz-pagination
        [nzPageIndex]="page"
        [nzTotal]="total"
        [nzPageSize]="pageSize"
        [nzShowSizeChanger]="true"
        [nzPageSizeOptions]="[10, 20, 50]"
        (nzPageIndexChange)="onPageChange($event)"
        (nzPageSizeChange)="onSizeChange($event)"
      />
    </div>
  `,
})
export class UserList implements OnInit {
  private userService = inject(UserService);
  private modal = inject(NzModalService);
  private message = inject(NzMessageService);
  private cdr = inject(ChangeDetectorRef);

  users: UserModel[] = [];
  loading = false;
  total = 0;
  page = 1;
  pageSize = 10;
  filters: UserFilters = {};
  private debounceTimer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    this.load();
  }

  onFilter() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.page = 1;
      this.load();
    }, 400);
  }

  onPageChange(page: number) {
    this.page = page;
    this.load();
  }

  onSizeChange(size: number) {
    this.pageSize = size;
    this.page = 1;
    this.load();
  }

  load() {
    this.loading = true;
    this.cdr.detectChanges();
    this.userService.findAll(this.page, this.pageSize, this.filters).subscribe({
      next: ({ rows, count }) => {
        this.users = rows;
        this.total = count;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
        this.message.error('Erro ao carregar usuários');
      },
    });
  }

  roleColor(role: string) {
    return ROLE_COLORS[role] || 'default';
  }

  openForm(user: UserModel) {
    this.modal
      .create({
        nzTitle: 'Editar Usuário',
        nzContent: UserForm,
        nzData: { user },
        nzFooter: null,
        nzWidth: 600,
      })
      .afterClose.subscribe((saved) => saved && this.load());
  }
}
