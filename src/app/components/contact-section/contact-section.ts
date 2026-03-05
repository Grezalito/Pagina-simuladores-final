import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-contact-section',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-section.html',
  styleUrl: './contact-section.css'
})
export class ContactSectionComponent {
  formData = {
    name: '',
    email: '',
    department: '',
    message: ''
  };

  isSubmitting = false;
  submitSuccess = false;
  submitError = '';

  constructor(private http: HttpClient) { }

  onSubmit() {
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    this.submitError = '';
    this.submitSuccess = false;

    this.http.post<{ message: string }>('http://localhost:3000/api/contact', this.formData)
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.submitSuccess = true;
          this.formData = { name: '', email: '', department: '', message: '' };
          setTimeout(() => this.submitSuccess = false, 5000);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.submitError = err.error?.error || 'Error al enviar el mensaje. Intenta nuevamente.';
          console.error(err);
        }
      });
  }
}
