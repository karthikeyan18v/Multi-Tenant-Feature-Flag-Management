import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LayoutComponent } from '../../shared/layout.component';
import { FeatureFlagService } from '../../core/feature-flag.service';
import { FlagCheckResult } from '../../core/models';

@Component({
  selector: 'app-end-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LayoutComponent,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
  ],
  templateUrl: './end-user.component.html',
  styleUrl: './end-user.component.css',
})
export class EndUserComponent {
  private fb = inject(FormBuilder);
  private flagsApi = inject(FeatureFlagService);
  private snack = inject(MatSnackBar);

  readonly loading = signal(false);
  readonly result = signal<FlagCheckResult | null>(null);
  readonly history = signal<FlagCheckResult[]>([]);

  readonly form = this.fb.group({
    key: [
      '',
      [Validators.required, Validators.pattern(/^[a-zA-Z0-9_.-]+$/)],
    ],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const key = this.form.value.key!.trim();
    this.loading.set(true);
    this.result.set(null);
    this.flagsApi.check(key).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.result.set(res);
        this.history.update((h) => [res, ...h.filter((x) => x.key !== res.key)].slice(0, 8));
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message || 'Failed to check flag';
        this.snack.open(msg, 'Dismiss', { duration: 4000 });
      },
    });
  }
}
