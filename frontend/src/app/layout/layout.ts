import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NzButtonModule],
  template: `
    <div class="d-flex flex-column vh-100">
      <nav class="navbar navbar-dark bg-dark px-4">
        <span class="navbar-brand mb-0">Sistema</span>
        <div class="d-flex align-items-center gap-3">
          @if (auth.isAdminOrGerente) {
            <a routerLink="/users" routerLinkActive="active" class="btn btn-outline-light btn-sm">
              Usuários
            </a>
            <a
              routerLink="/users/pending"
              routerLinkActive="active"
              class="btn btn-outline-light btn-sm"
            >
              Aprovações
            </a>
          }
          <a
            routerLink="/activities"
            routerLinkActive="active"
            class="btn btn-outline-light btn-sm"
          >
            Atividades
          </a>
          <button class="btn btn-outline-danger btn-sm" (click)="auth.logout()">Sair</button>
        </div>
      </nav>
      <main class="flex-grow-1 p-4 overflow-auto">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
})
export class Layout {
  protected auth = inject(AuthService);
}
