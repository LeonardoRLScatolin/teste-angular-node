import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./user-list/user-list').then((m) => m.UserList),
  },
  {
    path: 'pending',
    loadComponent: () => import('./pending-list/pending-list').then((m) => m.PendingList),
  },
];
