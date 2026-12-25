import { Routes } from '@angular/router';
import { EN } from './profile';
import { AR } from './profile.ar';

const loadComponent = () => import('./concepts/glass/glass-page').then((m) => m.GlassPage);

export const routes: Routes = [
  { path: '', pathMatch: 'full', data: { profile: EN }, loadComponent },
  { path: 'ar', data: { profile: AR }, loadComponent },
  { path: '**', redirectTo: '' },
];
