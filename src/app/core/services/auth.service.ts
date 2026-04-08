import { Injectable, signal, inject, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User, AuthResponse } from '../models/user.model';
import { ApiResponse } from '../models/api-response.model';
import { Observable, tap, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://tuktak-backend.onrender.com/api/auth';

  private currentUser = signal<User | null>(this.loadUser());
  isLoggedIn = computed(() => !!this.currentUser());
  isAdmin = computed(() => this.currentUser()?.role === 'ROLE_ADMIN' || this.currentUser()?.role === 'ROLE_SUPER_ADMIN' || this.currentUser()?.role === 'SUPER_ADMIN');

  private loadUser(): User | null {
    const data = localStorage.getItem('tuktak_user');
    return data ? JSON.parse(data) : null;
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/login`, { username, password }).pipe(
      map(res => res.data),
      tap(auth => {
        const user: User = {
          username: auth.username,
          role: auth.role
        };
        this.currentUser.set(user);

        localStorage.setItem('tuktak_token', auth.token);
        localStorage.setItem('tuktak_user', JSON.stringify(user));
      })
    );
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem('tuktak_user');
    localStorage.removeItem('tuktak_token');
  }

  getUser() { return this.currentUser; }
}
