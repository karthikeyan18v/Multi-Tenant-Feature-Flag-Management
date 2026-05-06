import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LayoutComponent } from '../../shared/layout.component';
import { OrganizationService } from '../../core/organization.service';
import { Organization } from '../../core/models';

@Component({
  selector: 'app-super-admin',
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
    MatTableModule,
    MatProgressBarModule,
  ],
  templateUrl: './super-admin.component.html',
  styleUrl: './super-admin.component.css',
})
export class SuperAdminComponent implements OnInit {
  private fb = inject(FormBuilder);
  private orgs = inject(OrganizationService);
  private snack = inject(MatSnackBar);

  readonly organizations = signal<Organization[]>([]);
  readonly loading = signal(false);
  readonly creating = signal(false);
  readonly displayedColumns = ['name', 'slug', 'createdAt'];

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    slug: [
      '',
      [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)],
    ],
  });

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.orgs.list().subscribe({
      next: (data) => {
        this.organizations.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snack.open('Failed to load organizations', 'Dismiss', { duration: 4000 });
      },
    });
  }

  create(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.creating.set(true);
    const { name, slug } = this.form.value;
    this.orgs.create(name!, slug!).subscribe({
      next: (org) => {
        this.creating.set(false);
        this.organizations.update((list) => [org, ...list]);
        this.form.reset({ name: '', slug: '' });
        this.snack.open(`Created “${org.name}”`, 'Dismiss', { duration: 3000 });
      },
      error: (err) => {
        this.creating.set(false);
        const msg = err?.error?.message || 'Failed to create organization';
        this.snack.open(msg, 'Dismiss', { duration: 4000 });
      },
    });
  }

  // Auto-suggest slug from name
  onNameBlur(): void {
    const slugCtrl = this.form.controls.slug;
    if (!slugCtrl.value) {
      const generated = (this.form.value.name || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-\s]/g, '')
        .replace(/\s+/g, '-');
      slugCtrl.setValue(generated);
    }
  }
}
