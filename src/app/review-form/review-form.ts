import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReviewsService } from '../services/reviews';

@Component({
  selector: 'app-review-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './review-form.html',
  styleUrl: './review-form.css'
})
export class ReviewForm implements OnInit {
  reviewForm!: FormGroup;
  simulatorId: string = '';
  isSubmitting = false;
  submitSuccess = false;
  submitError = '';
  hoveredRating = 0;

  constructor(
    private fb: FormBuilder,
    private reviewsService: ReviewsService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    // Get simulator ID from query params
    this.route.queryParams.subscribe(params => {
      this.simulatorId = params['simulator'] || 'default';
    });

    // Initialize form
    this.reviewForm = this.fb.group({
      company_name: ['', [Validators.required, Validators.maxLength(255)]],
      rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
      comment: ['', [Validators.maxLength(2000)]],
      visit_date: ['']
    });
  }

  setRating(rating: number) {
    this.reviewForm.patchValue({ rating });
  }

  onSubmit() {
    if (this.reviewForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      this.submitError = '';

      const reviewData = {
        ...this.reviewForm.value,
        simulator_id: this.simulatorId
      };

      this.reviewsService.createReview(reviewData).subscribe({
        next: (response) => {
          this.submitSuccess = true;
          this.isSubmitting = false;
          // Redirect to reviews page after 2 seconds
          setTimeout(() => {
            this.router.navigate(['/reviews'], { queryParams: { simulator: this.simulatorId } });
          }, 2000);
        },
        error: (error) => {
          this.isSubmitting = false;
          this.submitError = error.error?.error || 'Error al enviar la reseña. Por favor intente nuevamente.';
        }
      });
    }
  }

  get stars(): number[] {
    return [1, 2, 3, 4, 5];
  }
}
