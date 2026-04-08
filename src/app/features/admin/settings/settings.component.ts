import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { SiteSettings, SiteSettingsService } from '../../../core/services/site-settings.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <h1 class="display-6 fw-bold mb-4">Site Settings</h1>
      <p class="text-muted mb-4">Update hero carousel slides and homepage promotional content.</p>

      <!-- Hero Carousel -->
      <div class="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">Hero Carousel</h5>
          <button class="btn btn-sm btn-outline-primary rounded-pill" (click)="addSlide()">
            + Add Slide
          </button>
        </div>

        @for (slide of editable.heroSlides; track slide.image; let i = $index) {
          <div class="border rounded-3 p-3 mb-3 bg-light-subtle">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0">Slide {{ i + 1 }}</h6>
              <button class="btn btn-sm btn-outline-danger" (click)="removeSlide(i)" [disabled]="editable.heroSlides.length <= 1">
                Remove
              </button>
            </div>
            <div class="row g-3">
              <div class="col-md-8">
                <div class="mb-2">
                  <label class="form-label">Image URL</label>
                  <input class="form-control" [(ngModel)]="editable.heroSlides[i].image" name="image{{i}}">
                </div>
                <div class="mb-2">
                  <label class="form-label">Title</label>
                  <input class="form-control" [(ngModel)]="editable.heroSlides[i].title" name="title{{i}}">
                </div>
                <div class="mb-0">
                  <label class="form-label">Description</label>
                  <textarea class="form-control" rows="2" [(ngModel)]="editable.heroSlides[i].description" name="desc{{i}}"></textarea>
                </div>
              </div>
              <div class="col-md-4">
                <label class="form-label">Upload Image</label>
                <input type="file" class="form-control mb-2" accept="image/*" (change)="onImageUpload(i, $event)">
                <div class="ratio ratio-4x3 border rounded overflow-hidden" *ngIf="editable.heroSlides[i].image">
                  <img [src]="editable.heroSlides[i].image" alt="Preview" style="object-fit: cover;">
                </div>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Promo Section -->
      <div class="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <h5 class="fw-bold mb-3">Promo Section</h5>
        <div class="mb-2">
          <label class="form-label">Promo Title</label>
          <input class="form-control" [(ngModel)]="editable.promoTitle" name="promoTitle">
        </div>
        <div class="mb-2">
          <label class="form-label">Promo Description</label>
          <textarea class="form-control" rows="3" [(ngModel)]="editable.promoDescription" name="promoDescription"></textarea>
        </div>
        <div class="mb-0">
          <label class="form-label">Promo Button Text</label>
          <input class="form-control" [(ngModel)]="editable.promoButtonText" name="promoBtn">
        </div>
      </div>

      <!-- Theme Colors -->
      <div class="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <h5 class="fw-bold mb-3">Theme Colors</h5>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Primary Color</label>
            <div class="d-flex align-items-center gap-2">
              <input type="color" class="form-control form-control-color" [(ngModel)]="editable.primaryColor" name="primaryColor">
              <input class="form-control form-control-sm" [(ngModel)]="editable.primaryColor">
            </div>
          </div>
          <div class="col-md-6">
            <label class="form-label">Accent Color</label>
            <div class="d-flex align-items-center gap-2">
              <input type="color" class="form-control form-control-color" [(ngModel)]="editable.accentColor" name="accentColor">
              <input class="form-control form-control-sm" [(ngModel)]="editable.accentColor">
            </div>
          </div>
        </div>
      </div>

      <div class="d-flex gap-2 mb-5">
        <button class="btn btn-warning rounded-pill px-4 fw-bold" (click)="save()">Save Settings</button>
        <button class="btn btn-outline-secondary rounded-pill px-4" (click)="reset()">Reset Default</button>
      </div>

      @if (message) {
        <div class="alert alert-success mt-3">{{ message }}</div>
      }

      <!-- ✅ Change Password Section -->
      <div class="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <h5 class="fw-bold mb-1">Change Password</h5>
        <p class="text-muted small mb-3">Update your admin account password</p>

        @if (passwordError()) {
          <div class="alert alert-danger py-2 small">{{ passwordError() }}</div>
        }
        @if (passwordSuccess()) {
          <div class="alert alert-success py-2 small">{{ passwordSuccess() }}</div>
        }

        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label small fw-bold">Current Password</label>
            <input type="password" class="form-control rounded-3"
                   [(ngModel)]="passwordForm.oldPassword"
                   name="oldPassword" placeholder="Enter current password">
          </div>
          <div class="col-md-4">
            <label class="form-label small fw-bold">New Password</label>
            <input type="password" class="form-control rounded-3"
                   [(ngModel)]="passwordForm.newPassword"
                   name="newPassword" placeholder="Enter new password">
          </div>
          <div class="col-md-4">
            <label class="form-label small fw-bold">Confirm New Password</label>
            <input type="password" class="form-control rounded-3"
                   [(ngModel)]="passwordForm.confirmPassword"
                   name="confirmPassword" placeholder="Confirm new password">
          </div>
        </div>
        <div class="mt-3">
          <button class="btn btn-dark rounded-pill px-4" (click)="changePassword()">
            Update Password
          </button>
        </div>
      </div>

      <!-- ✅ Change Email Section -->
      <div class="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <h5 class="fw-bold mb-1">Change Email</h5>
        <p class="text-muted small mb-3">Update your admin login email</p>

        @if (emailError()) {
          <div class="alert alert-danger py-2 small">{{ emailError() }}</div>
        }
        @if (emailSuccess()) {
          <div class="alert alert-success py-2 small">{{ emailSuccess() }}</div>
        }

        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label small fw-bold">New Email</label>
            <input type="email" class="form-control rounded-3"
                   [(ngModel)]="emailForm.newEmail"
                   name="newEmail" placeholder="Enter new email">
          </div>
          <div class="col-md-6">
            <label class="form-label small fw-bold">Confirm Password</label>
            <input type="password" class="form-control rounded-3"
                   [(ngModel)]="emailForm.password"
                   name="emailPassword" placeholder="Enter your password to confirm">
          </div>
        </div>
        <div class="mt-3">
          <button class="btn btn-dark rounded-pill px-4" (click)="changeEmail()">
            Update Email
          </button>
        </div>
      </div>

    </div>
  `
})
export class SettingsComponent {
  private readonly settingsService = inject(SiteSettingsService);
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://tuktak-backend.onrender.com/api/auth';

  editable: SiteSettings = structuredClone(this.settingsService.settings());
  message = '';

  // ✅ Password form
  passwordForm = { oldPassword: '', newPassword: '', confirmPassword: '' };
  passwordError = signal<string | null>(null);
  passwordSuccess = signal<string | null>(null);

  // ✅ Email form
  emailForm = { newEmail: '', password: '' };
  emailError = signal<string | null>(null);
  emailSuccess = signal<string | null>(null);

  addSlide() {
    this.editable.heroSlides.push({
      image: '',
      title: 'New Slide',
      description: 'Add description'
    });
  }

  removeSlide(index: number) {
    if (this.editable.heroSlides.length <= 1) return;
    this.editable.heroSlides.splice(index, 1);
  }

  onImageUpload(index: number, event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.editable.heroSlides[index].image = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  save() {
    this.settingsService.updateSettings(this.editable);
    this.message = 'Settings saved successfully.';
    setTimeout(() => this.message = '', 2000);
  }

  reset() {
    this.settingsService.resetSettings();
    this.editable = structuredClone(this.settingsService.settings());
    this.message = 'Default settings restored.';
    setTimeout(() => this.message = '', 2000);
  }

  // ✅ Change Password
  changePassword() {
    this.passwordError.set(null);
    this.passwordSuccess.set(null);

    if (!this.passwordForm.oldPassword || !this.passwordForm.newPassword) {
      this.passwordError.set('Please fill in all password fields.');
      return;
    }
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.passwordError.set('New passwords do not match!');
      return;
    }
    if (this.passwordForm.newPassword.length < 6) {
      this.passwordError.set('New password must be at least 6 characters.');
      return;
    }

    this.http.post(`${this.apiUrl}/change-password`, {
      oldPassword: this.passwordForm.oldPassword,
      newPassword: this.passwordForm.newPassword
    }).subscribe({
      next: () => {
        this.passwordSuccess.set('Password changed successfully!');
        this.passwordForm = { oldPassword: '', newPassword: '', confirmPassword: '' };
        setTimeout(() => this.passwordSuccess.set(null), 3000);
      },
      error: (err) => {
        this.passwordError.set(err.error?.message || 'Failed to change password.');
      }
    });
  }

  // ✅ Change Email
  changeEmail() {
    this.emailError.set(null);
    this.emailSuccess.set(null);

    if (!this.emailForm.newEmail || !this.emailForm.password) {
      this.emailError.set('Please fill in all email fields.');
      return;
    }

    this.http.post(`${this.apiUrl}/change-email`, {
      newEmail: this.emailForm.newEmail,
      password: this.emailForm.password
    }).subscribe({
      next: () => {
        this.emailSuccess.set('Email changed successfully! Please login again.');
        this.emailForm = { newEmail: '', password: '' };
        setTimeout(() => this.emailSuccess.set(null), 3000);
      },
      error: (err) => {
        this.emailError.set(err.error?.message || 'Failed to change email.');
      }
    });
  }
}