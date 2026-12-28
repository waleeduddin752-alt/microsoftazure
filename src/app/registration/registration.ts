import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { COURSES } from '../data/courses';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-registration',
  imports: [FormsModule, RouterLink],
  templateUrl: './registration.html',
  styleUrl: './registration.css',
})
export class Registration {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  studentName = '';
  fatherName = '';
  email = '';
  rollNumber = '';
  studentClass = '';
  gender = '';
  phone = '';
  password = '';
  confirmPassword = '';

  readonly availableCourses = COURSES.map((course) => course.name);

  courses: string[] = [];

  readonly message = signal('');
  readonly isError = signal(false);
  readonly isSubmitting = signal(false);

  toggleCourse(course: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.courses = checked
      ? [...this.courses, course]
      : this.courses.filter((selected) => selected !== course);
  }

  async registerStudent(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    if (
      !this.studentName.trim() ||
      !this.fatherName.trim() ||
      !this.email.trim() ||
      !this.rollNumber.trim() ||
      !this.studentClass ||
      !this.gender ||
      !this.phone.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {
      this.showMessage('Please fill all required fields!', true);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.showMessage('Please enter a valid email address!', true);
      return;
    }

    if (this.password.length < 6) {
      this.showMessage('Password must be at least 6 characters long!', true);
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showMessage('Passwords do not match!', true);
      return;
    }

    this.isSubmitting.set(true);

    try {
      const result = await this.auth.register({
        name: this.studentName.trim(),
        fatherName: this.fatherName.trim(),
        email: this.email.trim(),
        rollNumber: this.rollNumber.trim(),
        studentClass: this.studentClass,
        gender: this.gender,
        phone: this.phone.trim(),
        password: this.password,
        courses: [...this.courses],
      });

      this.showMessage(result.message, !result.ok);

      if (result.ok) {
        this.router.navigate(['/login']);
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
