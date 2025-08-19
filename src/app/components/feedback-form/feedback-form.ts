import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Modal } from 'bootstrap';
import { Feedback } from '../../services/feedback';

@Component({
  selector: 'app-feedback-form',
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './feedback-form.html',
  styleUrl: './feedback-form.css'
})
export class FeedbackForm {
  private submitUrl = 'http://localhost:8080/api/feedback';
  private aiSuggestionUrl = 'http://localhost:5001/suggest'; // Flask endpoint


  feedbackForm: FormGroup;
  aiSuggestion: string = ''; // live AI suggestion text
  errorMessage: string = ''; // error message for AI suggestion

  private typingTimer: any;  //timer for debouncing

  @ViewChild('successModal') successModalRef!: ElementRef;
  private successModal!: Modal;
  private aiSuggestionModal!: Modal;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private feedbackService: Feedback
  ) {
    this.feedbackForm = this.fb.group({
      name: ['', Validators.required],
      issueType: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  setIssueType(type: string) {
    this.feedbackForm.get('issueType')?.setValue(type);
  }

  // Speech-to-text using browser Web Speech API
  startVoiceInput() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("❌ Your browser does not support voice input.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.start();

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      const current = this.feedbackForm.get('description')?.value || '';
      this.feedbackForm.get('description')?.setValue(current + ' ' + transcript);
    };

    recognition.onerror = (err: any) => {
      console.error("Voice input error:", err);
      alert("❌ Voice input failed. Please try again.");
    };
  }

  ngAfterViewInit(): void {
    const modalElement = document.getElementById('successModal');
    if (modalElement) {
      this.successModal = new Modal(modalElement);
    }

    const modalElement2 = document.getElementById('aiSuggestionModal');
    if (modalElement2) {
      this.aiSuggestionModal = new Modal(modalElement2);
    }
  }

  // Live AI Suggestion during typing
  onDescriptionChange() {
    const description = this.feedbackForm.get('description')?.value || '';

    if (description.trim()) {
      this.feedbackService.getAISuggestions(description).subscribe({
        next: (res) => {
          this.aiSuggestion = res.suggestion; // store suggestion
          this.errorMessage = '';
        },
        error: (err) => {
          this.aiSuggestion = '';
          this.errorMessage = err.error?.error || 'Failed to get AI suggestion.';
          console.error('AI suggestion error:', err);
        }
      });
    } else {
      this.aiSuggestion = '';
      this.errorMessage = '';
    }
  }

  // Apply AI suggestion into description field
  applySuggestion() {
    this.feedbackForm.get('description')?.setValue(this.aiSuggestion);
    this.aiSuggestion = ''; // clear after applying
  }

  onSubmit(): void {
    if (this.feedbackForm.invalid) {
      return;
    }

    const formData = this.feedbackForm.value;

    // Step 1: Send feedback to Spring Boot
    this.feedbackService.submitFeedback(formData).subscribe({
      next: () => {
        if (this.successModal) {
          this.successModal.show(); //call
        }

        // Step 2: Request AI suggestion from Flask
        this.feedbackService.getAISuggestions(formData.description).subscribe({
          next: (res) => {
            const suggestionElement = document.getElementById('aiSuggestionText');
            if (suggestionElement) {
              suggestionElement.textContent = res.suggestion;
            }
            if (this.aiSuggestionModal) {
              this.aiSuggestionModal.show();  //safe call
            }

            this.feedbackForm.reset();
            this.aiSuggestion = ''; // reset suggestion
          },
          error: (err) => {
            console.error("AI suggestion failed", err);
          }
        });
      },
      error: (err) => {
        console.error("Feedback submission failed", err);
      }
    });
  }

  // AI Suggestion Method
  getAISuggestions(description: string) {
    return this.http.post<{ suggestion: string }>(this.aiSuggestionUrl, { description });
  }
}
