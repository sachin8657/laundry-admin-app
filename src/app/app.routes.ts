import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { BookingsComponent } from './pages/bookings/bookings.component';
import { AssignEngineerComponent } from './pages/assign-engineer/assign-engineer.component';
import { EngineersComponent } from './pages/engineers/engineers.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { LoginComponent } from './pages/login/login.component';
import { AuthGuard, LoginGuard } from './guards/auth.guard';

export const routes: Routes = [
  { 
    path: 'login', 
    component: LoginComponent,
    canActivate: [LoginGuard]
  },
  { 
    path: 'home', 
    component: HomeComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'bookings', 
    component: BookingsComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'assign-engineer', 
    component: AssignEngineerComponent,
    canActivate: [AuthGuard],
    data: { roles: ['admin', 'manager'] } // Only admin and manager can assign
  },
  { 
    path: 'engineers', 
    component: EngineersComponent,
    canActivate: [AuthGuard],
    data: { roles: ['admin', 'manager'] } // Only admin and manager can manage engineers
  },
  { 
    path: 'reports', 
    component: ReportsComponent,
    canActivate: [AuthGuard],
    data: { roles: ['admin', 'manager'] } // Only admin and manager can view reports
  },
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: '**', redirectTo: '/home' } // Wildcard route for 404 pages
];
