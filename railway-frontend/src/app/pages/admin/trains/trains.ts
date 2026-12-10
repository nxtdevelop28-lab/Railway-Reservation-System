
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';

import { AdminService } from '../../../services/admin';

@Component({
  selector: 'app-trains',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trains.html'
})
export class Trains implements OnInit, OnDestroy {

  trains: any[] = [];

  trainNumber = '';
  trainName = '';

  error = '';
  success = '';
  loading = false;

  private routerSubscription?: Subscription;

  constructor(
    private adminService: AdminService,
    private router: Router
  ) {}

  ngOnInit(): void {

    // Load data when component opens
    this.loadTrains();

    // Reload when navigating back to this page
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {

      if (this.router.url.includes('/trains')) {
        this.loadTrains();
      }

    });
  }

  loadTrains(): void {

    this.loading = true;
    this.error = '';

    this.adminService.getTrains().subscribe({

      next: data => {
        this.trains = data;
        this.loading = false;
      },

      error: err => {
        console.error(err);
        this.error = 'Unable to load trains';
        this.loading = false;
      }

    });
  }

  addTrain(): void {

    this.error = '';
    this.success = '';

    const data = {
      train_number: this.trainNumber,
      train_name: this.trainName,
      is_active: true
    };

    this.adminService.createTrain(data).subscribe({

      next: () => {

        this.success = 'Train created successfully';

        this.trainNumber = '';
        this.trainName = '';

        this.loadTrains();
      },

      error: err => {
        this.error = err.error?.detail || 'Unable to create train';
      }

    });
  }

  toggleTrainStatus(id: number, isActive: boolean): void {

    const action = isActive ? 'deactivate' : 'activate';

    if (!confirm(`Are you sure you want to ${action} this train?`)) {
      return;
    }

    const request = isActive
      ? this.adminService.deactivateTrain(id)
      : this.adminService.activateTrain(id);

    request.subscribe({

      next: () => {
        this.success = `Train ${action}d successfully`;
        this.error = '';
        this.loadTrains();
      },

      error: () => {
        this.error = `Unable to ${action} train`;
        this.success = '';
      }

    });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

}
