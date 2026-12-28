
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  isLogin = true;

  name = '';
  email = '';
  password = '';
  message = '';

  toggleForm() {
    this.isLogin = !this.isLogin;
    this.message = '';
  }

  submitForm() {
    if (this.isLogin) {
      this.message = 'Login form submitted successfully!';
    } else {
      this.message = 'Registration successful!';
    }

    console.log({
      name: this.name,
      email: this.email,
      password: this.password
    });
  }
}
