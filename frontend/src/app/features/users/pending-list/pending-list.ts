import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzMessageService } from 'ng-zorro-antd/message';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserModel } from '../../../core/models';

@Component({
  selector: 'app-pending-list',
  imports: [NzTableModule, NzButtonModule, NzSelectModule, NzPaginationModule, FormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4>Aprovações Pendentes</h4>
    </div>
    <nz-table
      #table
      nzBordered
      nzSize="middle"
      [nzData]="pendingUsers"
      [nzLoading]="loading"
      [nzShowPagination]="false"
    >
      <thead>
        <tr>
          <th>Nome</th>
          <th>E-mail</th>
          <th>Telefone</th>
          <th>Cidade</th>
          @if (auth.isAdmin) { <th nzWidth="140px">Role</th> }
          <th nzWidth="120px">Ação</th>
        </tr>
      </thead>
      <tbody>
        @for (u of table.data; track u.id) {
          <tr>
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.phone }}</td>
            <td>{{ u.city }}</td>
            @if (auth.isAdmin) {
              <td>
                <nz-select [(ngModel)]="selectedRoles[u.id]" nzSize="small" style="width: 120px">
                  <nz-option nzValue="gerente" nzLabel="Gerente" />
                  <nz-option nzValue="user" nzLabel="Usuário" />
                </nz-select>
              </td>
            }
            <td>
              <button
                nz-button
                nzType="primary"
                nzSize="small"
                [nzLoading]="approving[u.id]"
                (click)="approve(u)"
              >
                Aprovar
              </button>
            </td>
          </tr>
        }
      </tbody>
    </nz-table>
    @if (total > pageSize) {
      <div class="d-flex justify-content-end mt-3">
        <nz-pagination
          [nzPageIndex]="page"
          [nzTotal]="total"
          [nzPageSize]="pageSize"
          (nzPageIndexChange)="onPageChange($event)"
        />
      </div>
    }
  `,
})
export class PendingList implements OnInit {
  private userService = inject(UserService);
  protected auth = inject(AuthService);
  private message = inject(NzMessageService);
  private cdr = inject(ChangeDetectorRef);

  pendingUsers: UserModel[] = [];
  loading = false;
  total = 0;
  page = 1;
  pageSize = 10;
  selectedRoles: Record<string, 'gerente' | 'user'> = {};
  approving: Record<string, boolean> = {};

  ngOnInit() {
    this.load();
  }

  onPageChange(page: number) {
    this.page = page;
    this.load();
  }

  load() {
    this.loading = true;
    this.cdr.detectChanges();
    this.userService.findPending(this.page, this.pageSize).subscribe({
      next: ({ rows, count }) => {
        this.pendingUsers = rows;
        this.total = count;
        rows.forEach((u) => (this.selectedRoles[u.id] = this.selectedRoles[u.id] || 'user'));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
        this.message.error('Erro ao carregar pendentes');
      },
    });
  }

  approve(user: UserModel) {
    const role = this.auth.isAdmin ? this.selectedRoles[user.id] : 'user';
    this.approving[user.id] = true;
    this.userService.approve(user.id, role).subscribe({
      next: () => {
        this.message.success(`${user.name} aprovado como ${role}!`);
        this.load();
      },
      error: (err) => {
        this.approving[user.id] = false;
        this.cdr.detectChanges();
        this.message.error(err.error?.message || 'Erro ao aprovar');
      },
    });
  }
}
