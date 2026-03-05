import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-appointments-section',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './appointments-section.html',
  styleUrl: './appointments-section.css'
})
export class AppointmentsSectionComponent {
  responseMsg: string = '';
  // Add properties for ngModel binding separately or use untyped forms for quick mvp

  onSubmit(event: Event) {
    event.preventDefault();
    // Logic later
    this.responseMsg = 'Funcionalidad de formulario en construcción...';
  }
}
