
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface User {
  user_id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'USER' | 'ADMIN';
  is_active: boolean;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://railway-ticket-booking-api.onrender.com/api/auth';
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  register(data: any): Observable<User> {
    return this.http.post<User>(
      `${this.apiUrl}/register`,
      data
    );
  }

  login(data: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      data
    ).pipe(
      tap(response => {
        if (this.isBrowser) {
          sessionStorage.setItem(
            'access_token',
            response.access_token
          );

          sessionStorage.setItem(
            'current_user',
            JSON.stringify(response.user)
          );
        }
      })
    );
  }

  getToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }

    return sessionStorage.getItem('access_token');
  }

  getCurrentUser(): User | null {
    if (!this.isBrowser) {
      return null;
    }

    const user = sessionStorage.getItem('current_user');

    return user ? JSON.parse(user) as User : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'ADMIN';
  }

  logout(): void {
    if (!this.isBrowser) {
      return;
    }

    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('current_user');
  }
}
