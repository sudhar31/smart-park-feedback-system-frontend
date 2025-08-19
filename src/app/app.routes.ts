import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';
import { FeedbackForm } from './components/feedback-form/feedback-form';

export const routes: Routes = [
    {path: '', redirectTo: 'feedback', pathMatch: 'full'},
    {path: 'feedback', component: FeedbackForm},
    {path: 'dashboard', component:Dashboard}
];
