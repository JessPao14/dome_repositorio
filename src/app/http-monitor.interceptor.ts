import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap, finalize } from 'rxjs/operators';
import { MonitorService, Solicitud } from './monitor.service';

@Injectable()
export class HttpMonitorInterceptor implements HttpInterceptor{
  constructor (private monitorService: MonitorService){}

  private solicitudes: Solicitud[] = [];  
  private solicitudes$ = new BehaviorSubject<Solicitud[]>([]);

  logRequest(solicitud: Solicitud) {
    this.solicitudes.push(solicitud);
    this.solicitudes$.next([...this.solicitudes]);
  }

  getSolicitudes(): Observable<Solicitud[]> {
    return this.solicitudes$.asObservable();
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const startTime = Date.now();

    this.solicitudes$.next([...this.solicitudes]);
    return next.handle(request).pipe(
      tap({
        next: (event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          const endTime = Date.now();
          const duration = endTime - startTime;
          console.log('Registro de respuesta exitosa', duration);

          this.monitorService.logRequest(
            request.url,
            request.method,
            event.status.toString(),
            duration,
            event.status  
          );
        }
        }
      }),

      catchError((error: HttpErrorResponse) => {
        console.log('REGISTRANDO DE ERROR', error.status)
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        
        this.monitorService.logRequest(
          request.url,
          request.method,
          String(error.status),
          duration,
          error.status, error.message
        );
        return throwError(() => error);
      })
    );
  }
}