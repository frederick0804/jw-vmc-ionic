import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full',
  },
  {
    path: 'welcome',
    loadComponent: () => import('./pages/welcome/welcome.page').then( m => m.WelcomePage)
  },
  {
    path: 'participants',
    loadComponent: () => import('./pages/participants/participants.page').then( m => m.ParticipantsPage)
  },
  {
    path: 'participants/add',
    loadComponent: () => import('./pages/participants/participant-form/participant-form.page').then( m => m.ParticipantFormPage)
  },
];
