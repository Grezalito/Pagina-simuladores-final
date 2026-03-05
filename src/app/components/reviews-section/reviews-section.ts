import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReviewsService, Review } from '../../services/reviews';

@Component({
    selector: 'app-reviews-section',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './reviews-section.html',
    styleUrl: './reviews-section.css'
})
export class ReviewsSectionComponent implements OnInit, OnDestroy {
    // Hardcoded fallback reviews (always shown if no DB reviews)
    private fallbackReviews: Review[] = [
        {
            company_name: 'María González',
            simulator_id: 'general',
            rating: 5,
            comment: 'La capacitación en manejo de maquinaria vial me abrió nuevas puertas laborales. ¡Increíble tecnología!',
        },
        {
            company_name: 'Roberto Campos',
            simulator_id: 'general',
            rating: 5,
            comment: 'Los simuladores son muy realistas. Nos sentimos mucho más preparados para situaciones de emergencia.',
        },
        {
            company_name: 'Lucía Mendez',
            simulator_id: 'general',
            rating: 5,
            comment: 'Poder practicar con equipos de última generación en mi ciudad es una oportunidad única.',
        }
    ];

    allReviews: Review[] = [];
    visibleReviews: Review[] = [];
    reviewForm!: FormGroup;
    isSubmitting = false;
    showForm = false;
    submitSuccess = false;
    submitError = '';
    hoveredRating = 0;

    // Carousel state
    currentIndex = 0;
    isTransitioning = false;
    private carouselInterval: any;

    constructor(
        private reviewsService: ReviewsService,
        private fb: FormBuilder
    ) { }

    ngOnInit() {
        this.allReviews = [...this.fallbackReviews];
        this.updateVisibleReviews();
        this.loadReviews();
        this.initForm();
        this.startCarousel();
    }

    ngOnDestroy() {
        this.stopCarousel();
    }

    initForm() {
        this.reviewForm = this.fb.group({
            company_name: ['', [Validators.required, Validators.maxLength(255)]],
            rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
            comment: ['', [Validators.maxLength(2000)]],
            simulator_id: ['general']
        });
    }

    loadReviews() {
        this.reviewsService.getReviews(undefined, 50, 0).subscribe({
            next: (response) => {
                if (response.reviews.length > 0) {
                    this.allReviews = response.reviews;
                }
                this.updateVisibleReviews();
            },
            error: () => {
                // On error, keep fallback reviews
                this.updateVisibleReviews();
            }
        });
    }

    // Carousel logic
    updateVisibleReviews() {
        if (this.allReviews.length <= 3) {
            this.visibleReviews = [...this.allReviews];
        } else {
            const end = this.currentIndex + 3;
            if (end <= this.allReviews.length) {
                this.visibleReviews = this.allReviews.slice(this.currentIndex, end);
            } else {
                // Wrap around
                this.visibleReviews = [
                    ...this.allReviews.slice(this.currentIndex),
                    ...this.allReviews.slice(0, end - this.allReviews.length)
                ];
            }
        }
    }

    startCarousel() {
        if (this.allReviews.length > 3) {
            this.carouselInterval = setInterval(() => {
                this.nextSlide();
            }, 5000);
        }
    }

    stopCarousel() {
        if (this.carouselInterval) {
            clearInterval(this.carouselInterval);
        }
    }

    nextSlide() {
        this.isTransitioning = true;
        setTimeout(() => {
            this.currentIndex = (this.currentIndex + 1) % this.allReviews.length;
            this.updateVisibleReviews();
            this.isTransitioning = false;
        }, 300);
    }

    prevSlide() {
        this.isTransitioning = true;
        setTimeout(() => {
            this.currentIndex = (this.currentIndex - 1 + this.allReviews.length) % this.allReviews.length;
            this.updateVisibleReviews();
            this.isTransitioning = false;
        }, 300);
    }

    // Form logic
    toggleForm() {
        this.showForm = !this.showForm;
        this.submitSuccess = false;
        this.submitError = '';
    }

    setRating(rating: number) {
        this.reviewForm.patchValue({ rating });
    }

    onSubmit() {
        if (this.reviewForm.valid && !this.isSubmitting) {
            this.isSubmitting = true;
            this.submitError = '';
            this.reviewsService.createReview(this.reviewForm.value).subscribe({
                next: () => {
                    this.isSubmitting = false;
                    this.submitSuccess = true;
                    this.loadReviews();
                    this.reviewForm.reset();
                    this.initForm();
                    setTimeout(() => {
                        this.showForm = false;
                        this.submitSuccess = false;
                    }, 3000);
                },
                error: (err) => {
                    this.isSubmitting = false;
                    this.submitError = 'Error al enviar la reseña. Intenta nuevamente.';
                    console.error(err);
                }
            });
        }
    }

    get stars(): number[] {
        return [1, 2, 3, 4, 5];
    }
}
