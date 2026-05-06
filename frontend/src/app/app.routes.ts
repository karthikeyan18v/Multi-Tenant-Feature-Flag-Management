import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'signup',
    loadComponent: () => import('./features/signup/signup.component').then((m) => m.SignupComponent),
  },
  {
    path: 'super-admin',
    canActivate: [authGuard, roleGuard('super_admin')],
    loadComponent: () =>
      import('./features/super-admin/super-admin.component').then((m) => m.SuperAdminComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('org_admin')],
    loadComponent: () =>
      import('./features/org-admin/org-admin.component').then((m) => m.OrgAdminComponent),
  },
  {
    path: 'user',
    canActivate: [authGuard, roleGuard('end_user')],
    loadComponent: () =>
      import('./features/end-user/end-user.component').then((m) => m.EndUserComponent),
  },
  { path: '**', redirectTo: 'login' },
];
