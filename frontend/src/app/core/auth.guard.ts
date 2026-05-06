import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Role } from './models';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  router.navigate(['/login']);
  return false;
};

export const roleGuard = (...allowed: Role[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isAuthenticated()) {
      router.navigate(['/login']);
      return false;
    }
    const role = auth.role();
    if (role && allowed.includes(role)) return true;
    // Send the user to their own dashboard rather than a 403 page
    router.navigate([defaultRouteFor(role)]);
    return false;
  };
};

export const defaultRouteFor = (role: Role | null): string => {
  switch (role) {
    case 'super_admin':
      return '/super-admin';
    case 'org_admin':
      return '/admin';
    case 'end_user':
      return '/user';
    default:
      return '/login';
  }
};
