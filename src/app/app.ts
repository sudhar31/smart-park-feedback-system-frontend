import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { FeedbackForm } from "./components/feedback-form/feedback-form";

@Component({
  selector: 'app-root',
  imports: [  
    ReactiveFormsModule,
    HttpClientModule,
    CommonModule,
    FeedbackForm
],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'smartpark-frontend';
}
