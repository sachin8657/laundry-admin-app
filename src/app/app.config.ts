import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

import { routes } from './app.routes';
import { AuthService } from './services/auth.service';
import { ThemeService } from './services/theme.service';
import { BookingService } from './services/booking.service';
import { EngineerService } from './services/engineer.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(routes), 
    provideClientHydration(withEventReplay()),
    AuthService,
    ThemeService,
    BookingService,
    EngineerService
  ]
};
