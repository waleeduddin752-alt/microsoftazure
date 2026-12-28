import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  name = '';
  email = '';
  subject = '';
  message = '';

  feedback = '';
  isError = false;

  submit(): void {
    if (!this.name.trim() || !this.email.trim() || !this.subject.trim() || !this.message.trim()) {
      this.showFeedback('Please fill all the fields!', true);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.showFeedback('Please enter a valid email address!', true);
      return;
    }

    if (this.message.trim().length < 10) {
      this.showFeedback('Message should be at least 10 characters long!', true);
      return;
    }

    this.showFeedback('Thanks for reaching out! Your message has been received.', false);

    this.name = '';
    this.email = '';
    this.subject = '';
    this.message = '';
  }

  private showFeedback(text: string, isError: boolean): void {
    this.feedback = text;
    this.isError = isError;
  }
}
