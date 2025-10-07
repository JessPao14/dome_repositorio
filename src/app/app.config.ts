import { ApplicationConfig, NgModule, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpMonitorInterceptor } from './http-monitor.interceptor';
import { routes } from './app.routes';
import { MonitorService } from './monitor.service';

@NgModule({
  imports: [
    HttpClientModule
  ],

  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: HttpMonitorInterceptor, multi: true }
  ],

})

export class AppModule { }

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    MonitorService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpMonitorInterceptor,
      multi: true
    }
  ]
};