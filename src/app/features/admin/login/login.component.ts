import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5 mt-5">
      <div class="row justify-content-center">
        <div class="col-md-5 col-lg-4">
          <div class="card shadow-lg border-0 rounded-4">
            <div class="card-body p-5">
              <div class="text-center mb-4">
                <i class="bi bi-shield-lock-fill text-warning display-4"></i>
                <h3 class="fw-bold mt-2">Staff Portal</h3>
                <p class="text-muted">Sign in to manage TukTak Deal</p>
              </div>

              @if (error()) {
                <div class="alert alert-danger mb-4 py-2 small">{{ error() }}</div>
              }

              <form (submit)="login()">
                <div class="mb-3">
                  <label class="form-label small fw-bold">Username</label>
                  <input type="text" class="form-control" [(ngModel)]="username" name="username"  required>
                </div>
                <div class="mb-4">
                  <label class="form-label small fw-bold">Password</label>
                  <input type="password" class="form-control" [(ngModel)]="password" name="password"  required>
                </div>
                <button type="submit" class="btn btn-dark w-100 py-2 rounded-pill fw-bold">Login to Admin</button>
              </form>
            </div>
          </div>
          <p class="text-center mt-4 text-muted small">
            Access restricted to authorized personnel.
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  username = '';
  password = '';
  error = signal('');
  private auth = inject(AuthService);
  private router = inject(Router);

  login() {
    this.error.set('');
    this.auth.login(this.username, this.password).subscribe({
      next: () => {
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Invalid username or password.');
      }
    });
  }
}
