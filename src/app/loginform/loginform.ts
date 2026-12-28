import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-loginform',
  imports: [FormsModule, RouterLink],
  templateUrl: './loginform.html',
  styleUrl: './loginform.css',
})
export class Loginform implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';

  readonly message = signal('');
  readonly isError = signal(false);
  readonly isSubmitting = signal(false);

  ngOnInit(): void {
    if (this.auth.currentUser()) {
      this.router.navigate(['/']);
      return;
    }

    const notice = this.auth.consumeNotice();

    if (notice) {
      this.showMessage(notice, false);
    }
  }

  async login(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    if (!this.email.trim() || !this.password) {
      this.showMessage('Please enter Email and Password!', true);
      return;
    }

    this.isSubmitting.set(true);

    try {
      const result = await this.auth.login(this.email, this.password);
      this.showMessage(result.message, !result.ok);

      if (result.ok) {
        this.email = '';
        this.password = '';
        this.router.navigate(['/']);
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private showMessage(text: string, isError: boolean): void {
    this.message.set(text);
    this.isError.set(isError);
  }
}
