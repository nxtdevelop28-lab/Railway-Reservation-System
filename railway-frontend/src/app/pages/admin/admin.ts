
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterLink ],
  templateUrl: './admin.html'
})
export class Admin {
constructor(
  private location: Location
) {}

canGoBack = true;
canGoForward = true;

goBack(): void {
  this.location.back();
}

goForward(): void {
  this.location.forward();
}
  menu = [
    {
      name: 'Manage Trains',
      url: '/admin/trains',
      icon: '🚆'
    },
    {
      name: 'Manage Stations',
      url: '/admin/stations',
      icon: '📍'
    },
    {
      name: 'Manage Routes',
      url: '/admin/routes',
      icon: '🛤️'
    },
    {
      name: 'Manage Schedules',
      url: '/admin/schedules',
      icon: '📅'
    }
  ];

}
