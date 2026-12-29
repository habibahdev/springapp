import {inject} from '@angular/core';
import {CanActivateFn, Router} from '@angular/router';
import {AuthService} from '../services/auth.service';

/**
 * Autorise uniquement les utilisateurs connectés ayant le rôle USER.
 */
export const userGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login'], {
      queryParams: {returnUrl: '/account'}
    });
  }

  if (auth.session()?.role !== 'USER') {
    return router.createUrlTree(['/']);
  }

  return true;
};
