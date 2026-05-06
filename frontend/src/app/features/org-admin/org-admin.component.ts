import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LayoutComponent } from '../../shared/layout.component';
import { FeatureFlagService } from '../../core/feature-flag.service';
import { FeatureFlag } from '../../core/models';

@Component({
  selector: 'app-org-admin',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DatePipe,
    LayoutComponent,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatTableModule,
    MatProgressBarModule,
    MatCheckboxModule,
    MatDialogModule,
  ],
  templateUrl: './org-admin.component.html',
  styleUrl: './org-admin.component.css',
})
export class OrgAdminComponent implements OnInit {
  private fb = inject(FormBuilder);
  private flagsApi = inject(FeatureFlagService);
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  readonly flags = signal<FeatureFlag[]>([]);
  readonly loading = signal(false);
  readonly creating = signal(false);
  readonly displayedColumns = ['key', 'enabled', 'description', 'updatedAt', 'actions'];

  readonly form = this.fb.group({
    key: [
      '',
      [Validators.required, Validators.pattern(/^[a-zA-Z0-9_.-]+$/)],
    ],
    description: [''],
    enabled: [false],
  });

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.flagsApi.list().subscribe({
      next: (data) => {
        this.flags.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snack.open('Failed to load flags', 'Dismiss', { duration: 4000 });
      },
    });
  }

  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.creating.set(true);
    const v = this.form.value;
    this.flagsApi
      .create({ key: v.key!, enabled: !!v.enabled, description: v.description || '' })
      .subscribe({
        next: (flag) => {
          this.creating.set(false);
          this.flags.update((list) => [flag, ...list]);
          this.form.reset({ key: '', description: '', enabled: false });
          this.snack.open(`Created “${flag.key}”`, 'Dismiss', { duration: 3000 });
        },
        error: (err) => {
          this.creating.set(false);
          const msg = err?.error?.message || 'Failed to create flag';
          this.snack.open(msg, 'Dismiss', { duration: 4000 });
        },
      });
  }

  toggle(flag: FeatureFlag): void {
    const next = !flag.enabled;
    this.flagsApi.update(flag._id, { enabled: next }).subscribe({
      next: (updated) => {
        this.flags.update((list) =>
          list.map((f) => (f._id === flag._id ? updated : f))
        );
      },
      error: () => {
        this.snack.open('Failed to update flag', 'Dismiss', { duration: 3000 });
      },
    });
  }

  remove(flag: FeatureFlag): void {
    if (!confirm(`Delete flag “${flag.key}”? This cannot be undone.`)) return;
    this.flagsApi.delete(flag._id).subscribe({
      next: () => {
        this.flags.update((list) => list.filter((f) => f._id !== flag._id));
        this.snack.open('Deleted', 'Dismiss', { duration: 2500 });
      },
      error: () => {
        this.snack.open('Failed to delete flag', 'Dismiss', { duration: 3000 });
      },
    });
  }
}
