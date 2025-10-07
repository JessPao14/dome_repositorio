import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from'@angular/common/http';

export interface Solicitud {
errorStatus: any;
  url: string;
  method: string;
  status: number;
  duration: number; 
  timestamp: number
  errorMessage?: string; 
}

@Injectable({
  providedIn: 'root'
})
export class MonitorService {
  getData(): Observable<Solicitud[]> {
    return this.solicitudes$.asObservable();
  }

  getSolicitudes() {
    return this.solicitudes$.asObservable();
  }
  get<T>(arg0: string): Observable<unknown> | import("rxjs").Subscribable<unknown> | PromiseLike<unknown> | undefined {
    throw new Error('Method not implemented.');
  }
  private solicitudes: Solicitud[] = [];
  private solicitudes$ = new BehaviorSubject<Solicitud[]>(this.solicitudes);
  private requestHistory: Solicitud[] = [];
  private requestLogsSubject = new BehaviorSubject<Solicitud[]>([]);
  public history$: Observable<Solicitud[]> = this.requestLogsSubject.asObservable();
  historySubject: any;

  constructor(private http: HttpClient) { }

  logRequest( 
    url: string,
    userId: string,
    method: string, 
    status: number, 
    duration: number, 
    errorMessage?: string

  
  ): void {
    const logEntry: Solicitud = {
      url,
      method,
      status,
      duration,
      timestamp: Date.now(),
      errorMessage,
      errorStatus: undefined
    };
    this.solicitudes.push(logEntry);
    this.solicitudes$.next(this.solicitudes);

 
    this.requestHistory.push(logEntry);
    this.historySubject.next(this.requestHistory);
    console.log('Solicitud Registrada', logEntry);
  }

  fetchUsers(): Observable<any> {
    const apiUrl = 'https://jsonplaceholder.typicode.com/users';
    return this.http.get<any[]>(apiUrl);
  }
  getLatencies$(): number[] {
    return this.requestHistory.map(log => log.duration);
  }
  
} 
