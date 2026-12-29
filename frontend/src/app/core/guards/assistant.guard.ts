import {CanActivateFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {AuthService} from '../services/auth.service';

/**
 * Empêche les administrateurs d'accéder à l'assistant.
 * L'assistant reste accessible aux visiteurs et aux utilisateurs.
 */
export const assistantGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.isAdmin()
    ? router.createUrlTree(['/admin'])
    : true;
};
