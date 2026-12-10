
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminService } from '../../../services/admin';

@Component({
  selector: 'app-routes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './routes.html'
})
export class Routes implements OnInit {

  trains: any[] = [];
  stations: any[] = [];
  routeStops: any[] = [];

  trainId: number | null = null;
  stationId: number | null = null;
  stopNumber = 1;
  dayNumber = 1;
  arrivalTime = '';
  departureTime = '';

  error = '';
  message = '';

  constructor(private adminService: AdminService) {}


  ngOnInit(): void {
  this.adminService.getTrains().subscribe({
    next: data => this.trains = data.filter(t => t.is_active),
    error: err => this.error = 'Unable to load trains'
  });

  this.adminService.getStations().subscribe({
    next: data => this.stations = data,
    error: err => this.error = 'Unable to load stations'
  });
}

  loadRoutes() {

    if (!this.trainId) return;

    this.adminService.getRoutes(this.trainId).subscribe({
      next: data => this.routeStops = data,
      error: () => this.error = 'Unable to load routes'
    });

  }

  addStop() {

    this.error = '';
    this.message = '';

    if (!this.trainId || !this.stationId) {
      this.error = 'Select train and station';
      return;
    }

    const data = {
      station_id: this.stationId,
      stop_number: this.stopNumber,
      day_number: this.dayNumber,
      arrival_time: this.arrivalTime || null,
      departure_time: this.departureTime || null
    };

    this.adminService.addRoute(
      this.trainId,
      data
    ).subscribe({

      next: () => {
        this.message = 'Route stop added successfully';
        this.loadRoutes();
      },

      error: err => {
        this.error = err.error?.detail || 'Unable to add route stop';
      }

    });

  }

  deleteStop(routeId: number) {

    if (!this.trainId) return;

    if (!confirm('Delete this route stop?')) return;

    this.adminService.deleteRoute(
      this.trainId,
      routeId
    ).subscribe({

      next: () => {
        this.message = 'Route stop deleted';
        this.loadRoutes();
      },

      error: err => {
        this.error = err.error?.detail || 'Unable to delete route stop';
      }

    });

  }

}
