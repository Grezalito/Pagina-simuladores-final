import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReviewsService, Review, ReviewStats } from '../services/reviews';

@Component({
  selector: 'app-reviews',
  imports: [CommonModule, RouterLink],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css'
})
export class Reviews implements OnInit {
  reviews: Review[] = [];
  stats: ReviewStats | null = null;
  simulatorId: string = '';
  isLoading = true;
  error = '';
  total = 0;
  limit = 20;
  offset = 0;

  constructor(
    private reviewsService: ReviewsService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    // Get simulator ID from query params if provided
    this.route.queryParams.subscribe(params => {
      this.simulatorId = params['simulator'] || '';
      this.loadReviews();
      if (this.simulatorId) {
        this.loadStats();
      }
    });
  }

  loadReviews() {
    this.isLoading = true;
    this.error = '';

    this.reviewsService.getReviews(this.simulatorId, this.limit, this.offset).subscribe({
      next: (response) => {
        this.reviews = response.reviews;
        this.total = response.total;
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Error al cargar las reseñas';
        this.isLoading = false;
        console.error('Error loading reviews:', error);
      }
    });
  }

  loadStats() {
    this.reviewsService.getStats(this.simulatorId).subscribe({
      next: (stats) => {
        this.stats = stats;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
      }
    });
  }

  getStarArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, index) => index < Math.round(rating));
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  loadMore() {
    this.offset += this.limit;
    this.loadReviews();
  }

  get hasMore(): boolean {
    return this.offset + this.limit < this.total;
  }
}
