
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminService } from '../../../services/admin';

@Component({
  selector: 'app-stations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stations.html'
})
export class Stations implements OnInit {

  stations: any[] = [];

  station_code = '';
  station_name = '';
  city = '';
  state = '';

  message = '';
  error = '';

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.loadStations();
  }

  loadStations() {
    this.adminService.getStations().subscribe({
      next: data => this.stations = data,
      error: () => this.error = 'Unable to load stations'
    });
  }

  addStation() {

    this.message = '';
    this.error = '';

    const data = {
      station_code: this.station_code,
      station_name: this.station_name,
      city: this.city,
      state: this.state
    };

    this.adminService.createStation(data).subscribe({

      next: () => {

        this.message = 'Station created successfully';

        this.station_code = '';
        this.station_name = '';
        this.city = '';
        this.state = '';

        this.loadStations();
      },

      error: err => {
        window.alert('Station creation failed');
        this.error = err.error?.detail || 'Station creation failed';
      }

    });

  }

  deleteStation(id: number) {

    if (!confirm('Delete this station?')) return;

    this.adminService.deleteStation(id).subscribe({

      next: () => {
        this.message = 'Station deleted';
        this.loadStations();
      },

      error: err => {
        this.error = err.error?.detail || 'Unable to delete station';
      }

    });

  }

}
