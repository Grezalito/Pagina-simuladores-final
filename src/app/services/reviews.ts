import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Review {
  id?: number;
  company_name: string;
  simulator_id: string;
  rating: number;
  comment?: string;
  visit_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ReviewsResponse {
  reviews: Review[];
  total: number;
  limit: number;
  offset: number;
}

export interface ReviewStats {
  total_reviews: number;
  average_rating: number;
  five_stars: number;
  four_stars: number;
  three_stars: number;
  two_stars: number;
  one_star: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewsService {
  private apiUrl = 'http://localhost:3000/api/reviews';

  constructor(private http: HttpClient) { }

  // Get all reviews with optional filters
  getReviews(simulatorId?: string, limit: number = 50, offset: number = 0): Observable<ReviewsResponse> {
    let params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    if (simulatorId) {
      params = params.set('simulator_id', simulatorId);
    }

    return this.http.get<ReviewsResponse>(this.apiUrl, { params });
  }

  // Get single review by ID
  getReview(id: number): Observable<Review> {
    return this.http.get<Review>(`${this.apiUrl}/${id}`);
  }

  // Create new review
  createReview(review: Review): Observable<{ message: string; review: Review }> {
    return this.http.post<{ message: string; review: Review }>(this.apiUrl, review);
  }

  // Get statistics for a simulator
  getStats(simulatorId: string): Observable<ReviewStats> {
    return this.http.get<ReviewStats>(`${this.apiUrl}/stats/${simulatorId}`);
  }
}
