import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAdminOrGerente || router.createUrlTree(['/activities']);
};
