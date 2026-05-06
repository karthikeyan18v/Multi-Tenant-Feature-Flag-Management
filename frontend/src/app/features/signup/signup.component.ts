import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';
import { OrganizationService } from '../../core/organization.service';
import { defaultRouteFor } from '../../core/auth.guard';
import { PublicOrganization } from '../../core/models';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatRadioModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css',
})
export class SignupComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private orgs = inject(OrganizationService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  readonly loading = signal(false);
  readonly hidePassword = signal(true);
  readonly organizations = signal<PublicOrganization[]>([]);
  readonly orgLoadError = signal<string | null>(null);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['end_user' as 'end_user' | 'org_admin', Validators.required],
    organizationSlug: ['', Validators.required],
  });

  ngOnInit(): void {
    this.orgs.listPublic().subscribe({
      next: (list) => this.organizations.set(list),
      error: () => this.orgLoadError.set('Could not load organizations. Try again later.'),
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const v = this.form.value;
    this.auth
      .signup({
        email: v.email!,
        password: v.password!,
        role: v.role!,
        organizationSlug: v.organizationSlug!,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.snack.open('Account created', 'Dismiss', { duration: 3000 });
          this.router.navigate([defaultRouteFor(res.user.role)]);
        },
        error: (err) => {
          this.loading.set(false);
          const msg = err?.error?.message || 'Signup failed';
          this.snack.open(msg, 'Dismiss', { duration: 4000 });
        },
      });
  }
}
