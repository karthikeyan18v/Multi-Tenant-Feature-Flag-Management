import { Component, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="app-toolbar">
      <mat-icon class="brand-icon">flag</mat-icon>
      <span class="brand">Feature Flags</span>
      <span class="title">{{ title() }}</span>
      <span class="spacer"></span>
      @if (auth.user(); as u) {
        <span class="user">
          {{ u.email }}
          @if (u.organization) {
            <span class="org-pill">{{ u.organization.name }}</span>
          }
          <span class="role-pill">{{ roleLabel(u.role) }}</span>
        </span>
        <button mat-icon-button (click)="logout()" aria-label="Sign out">
          <mat-icon>logout</mat-icon>
        </button>
      }
    </mat-toolbar>
    <main class="content">
      <ng-content />
    </main>
  `,
  styles: [
    `
      .app-toolbar { gap: 12px; }
      .brand-icon { margin-right: 4px; }
      .brand { font-weight: 600; }
      .title { font-weight: 400; opacity: 0.85; }
      .spacer { flex: 1 1 auto; }
      .user { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; }
      .org-pill, .role-pill {
        background: rgba(255,255,255,0.18);
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 12px;
      }
      .content { padding: 24px; max-width: 1100px; margin: 0 auto; }
    `,
  ],
})
export class LayoutComponent {
  protected auth = inject(AuthService);
  private router = inject(Router);

  readonly title = input<string>('');

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  roleLabel(role: string): string {
    if (role === 'super_admin') return 'Super Admin';
    if (role === 'org_admin') return 'Admin';
    return 'User';
  }
}
