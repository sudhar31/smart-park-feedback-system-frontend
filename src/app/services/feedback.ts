import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Feedback {
  private feedbackUrl = 'http://localhost:8080/api/feedback'; // Spring Boot API
  private aiUrl = 'http://localhost:5001/suggest'; // Flask API

  constructor(private http: HttpClient) {}

  submitFeedback(feedbackData: any): Observable<any> {
    return this.http.post<any>(this.feedbackUrl, feedbackData);
  }

  getAISuggestions(feedbackText: string): Observable<{ suggestion: string }> {
    return this.http.post<{ suggestion: string }>('http://localhost:5001/suggest', { feedback: feedbackText });
  }
}
