import { Routes } from '@angular/router';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { Courses } from './courses/courses';
import { Dashboard } from './dashboard/dashboard';
import { authGuard } from './guards/auth.guard';
import { Loginform } from './loginform/loginform';
import { Registration } from './registration/registration';

export const routes: Routes = [
  { path: '', component: Dashboard, canActivate: [authGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'login', component: Loginform },
  { path: 'registration', component: Registration },
  { path: 'about', component: About },
  { path: 'courses', component: Courses },
  { path: 'contact', component: Contact },
  { path: '**', redirectTo: 'login' },
];
