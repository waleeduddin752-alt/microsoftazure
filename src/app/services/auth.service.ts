import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface User {
  id: number;
  name: string;
  fatherName: string;
  email: string;
  rollNumber: string;
  studentClass: string;
  gender: string;
  phone: string;
  courses: string[];
  createdAt: string;
}

export interface RegisterPayload {
  name: string;
  fatherName: string;
  email: string;
  rollNumber: string;
  studentClass: string;
  gender: string;
  phone: string;
  password: string;
  courses: string[];
}

export interface AuthResult {
  ok: boolean;
  message: string;
  user?: User;
}

const SESSION_KEY = 'currentUser';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly currentUser = signal<User | null>(this.readSession());
  readonly notice = signal('');

  consumeNotice(): string {
    const text = this.notice();
    this.notice.set('');
    return text;
  }

  async register(payload: RegisterPayload): Promise<AuthResult> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthResult>('/api/register', payload),
      );

      if (response.ok) {
        this.notice.set(response.message);
      }

      return response;
    } catch (error) {
      return this.toErrorResult(error);
    }
  }

  async login(email: string, password: string): Promise<AuthResult> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthResult>('/api/login', { email, password }),
      );

      if (response.ok && response.user) {
        this.currentUser.set(response.user);
        localStorage.setItem(SESSION_KEY, JSON.stringify(response.user));
      }

      return response;
    } catch (error) {
      return this.toErrorResult(error);
    }
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(SESSION_KEY);
  }

  private toErrorResult(error: unknown): AuthResult {
    if (error instanceof HttpErrorResponse) {
      const serverMessage = (error.error as { message?: unknown } | null)?.message;

      return {
        ok: false,
        message:
          typeof serverMessage === 'string'
            ? serverMessage
            : 'Could not reach the server. Please make sure the API server is running (npm run server).',
      };
    }

    return { ok: false, message: 'Something went wrong. Please try again.' };
  }

  private readSession(): User | null {
    try {
      const stored = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
      return stored as User | null;
    } catch {
      return null;
    }
  }
}
