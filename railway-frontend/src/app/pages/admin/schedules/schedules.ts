
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminService } from '../../../services/admin';

@Component({
  selector: 'app-schedules',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './schedules.html'
})
export class Schedules implements OnInit {

  trains: any[] = [];

  trainId: number | null = null;

  startDate = '';
  endDate = '';
  runningDays = [
  { name: 'Monday', value: 0, selected: false },
  { name: 'Tuesday', value: 1, selected: false },
  { name: 'Wednesday', value: 2, selected: false },
  { name: 'Thursday', value: 3, selected: false },
  { name: 'Friday', value: 4, selected: false },
  { name: 'Saturday', value: 5, selected: false },
  { name: 'Sunday', value: 6, selected: false }
];

  classes = [
    { code: 'SL', selected: true, capacity: 100, fare: 250 },
    { code: '3A', selected: true, capacity: 60, fare: 650 },
    { code: '2A', selected: true, capacity: 40, fare: 950 },
    { code: '1A', selected: false, capacity: 20, fare: 1500 }
  ];

  result: any = null;
  error = '';

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.adminService.getTrains().subscribe({
      next: data => this.trains = data.filter(t => t.is_active),
      error: () => this.error = 'Unable to load trains'
    });
  }

  
generate() {

  this.error = '';
  this.result = null;

  if (!this.trainId) {
    this.error = 'Select a train';
    return;
  }

  // Get selected running days
  const selectedDays = this.runningDays
    .filter(day => day.selected)
    .map(day => day.value);

  if (selectedDays.length === 0) {
    this.error = 'Select at least one running day';
    return;
  }

  const selected = this.classes.filter(c => c.selected);

  if (selected.length === 0) {
    this.error = 'Select at least one travel class';
    return;
  }

  if (!this.startDate || !this.endDate) {
    this.error = 'Select schedule start and end dates';
    return;
  }

  if (this.endDate < this.startDate) {
    this.error = 'End date must be after start date';
    return;
  }

  const fares: any = {};
  const capacities: any = {};

  selected.forEach(c => {
    fares[c.code] = c.fare;
    capacities[c.code] = c.capacity;
  });

  const request = {
    start_date: this.startDate,
    end_date: this.endDate,
    classes: fares,
    capacities: capacities
  };

  // STEP 1: Save Running Days
  this.adminService.updateRunningDays(
    this.trainId,
    selectedDays
  ).subscribe({

    next: () => {

      // STEP 2: Generate Schedules
      this.adminService.generateSchedules(
        this.trainId!,
        request
      ).subscribe({

        next: data => {
          this.result = data;
          this.error = '';
        },

        error: err => {
          this.error =
            err.error?.detail || 'Schedule generation failed';
        }

      });

    },

    error: err => {
      this.error =
        err.error?.detail || 'Unable to save running days';
    }

  });

}


}
