import { Component, NgModule, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subscribable, Subscription } from 'rxjs';
import { BaseChartDirective } from 'ng2-charts';
import { MonitorService, Solicitud } from '../monitor.service'; 
import { Chart, ChartConfiguration, ChartData, ChartOptions, ChartType } from 'chart.js';
import { HttpClient } from '@angular/common/http';

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}
interface Post {
  userId: number;
  id: number;
  titulo: string;
  Cuerpo: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit, OnDestroy {

  requestHistory: Solicitud[] = [];
  private historySubscription: Subscription | undefined;


  histogramData: any;
  barChartOptions: any;
  users: User[] = [];
  users$: Observable<User[]> | Subscribable<User[]> | PromiseLike<User[]> | undefined;
  http: HttpClient = new HttpClient(null as any);
solicitudes: any;

  constructor(private monitorService: MonitorService) {}

  ngOnInit(): void {
    this.monitorService.getData().subscribe(data => {
      this.solicitudes = data;
    });
    this.users$ = this.http.get<User[]>('https://jsonplaceholder.typicode.com/users');
    this.historySubscription = this.monitorService.history$.subscribe(
      (data) => {
            this.requestHistory = data.slice().reverse();
            this.generarGrafico(this.requestHistory);
      }
    );
    
    this.barChartOptions = { 
      responsive: true,
      scales: {
        x: {title: { display: true, text: 'Latencia (ms)' }},
        y: {title: { display: true, text: 'Frecuencia' }, beginAtZero: true}
        }
      };
    this.generarGrafico(this.requestHistory);
  }


  generarGrafico(data: Solicitud[]): void {
    const durations = data.map(solicitud => solicitud.duration);
    const labels = data.map((_, i) => `#${i + 1}`);
    new Chart('histogram', {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Duración (ms)',
          data: durations,
          backgroundColor: '#4CAF50'
        }]
      }
    });
  }

  ngOnDestroy(): void {
    
    if (this.historySubscription) {
      this.historySubscription.unsubscribe();
    }
  }
}