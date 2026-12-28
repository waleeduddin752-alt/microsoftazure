import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { COURSES } from '../data/courses';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly currentUser = this.auth.currentUser;

  ngOnInit(): void {
    if (!this.currentUser()) {
      this.router.navigate(['/login']);
    }
  }

  get initials(): string {
    const name = this.currentUser()?.name.trim();
    return name ? name.charAt(0).toUpperCase() : 'U';
  }

  get courseCount(): number {
    return this.currentUser()?.courses.length ?? 0;
  }

  iconFor(courseName: string): string {
    return COURSES.find((course) => course.name === courseName)?.icon ?? '📘';
  }
}
