
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BookingService,
  BookingRequest,
  BookingResponse
} from '../../services/booking';
import { PnrStatus } from '../pnr-status/pnr-status';
import { ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../services/auth';
interface Passenger {
  passenger_name: string;
  age: number;
  gender: string;
}

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule,PnrStatus],
  templateUrl: './booking.html',
  styleUrl: './booking.scss'
})
export class Booking implements OnInit {

  scheduleId: number | null = null;
  user_id = '';
  trainNumber = '';
  trainName = '';
  journeyDate = '';
  travelClass = '';
  fare = 0;

  passengers: Passenger[] = [
    {
      passenger_name: '',
      age: 18,
      gender: 'Male'
    }
  ];

  loading = false;
  errorMessage = '';

  bookingResult: BookingResponse | null = null;

constructor(
  private route: ActivatedRoute,
  private router: Router,
  private bookingService: BookingService,
  private authService: AuthService,
  private cdr: ChangeDetectorRef
) {}
  ngOnInit(): void {

    this.route.queryParamMap.subscribe(params => {

      const id = Number(params.get('schedule_id'));
      const fareValue = Number(params.get('fare'));

      this.scheduleId =
        Number.isInteger(id) && id > 0 ? id : null;

      this.trainNumber = params.get('train_number') || '';
      this.trainName = params.get('train_name') || '';
      this.journeyDate = params.get('journey_date') || '';
      this.travelClass = params.get('travel_class') || '';
      this.fare = Number.isFinite(fareValue) && fareValue >= 0? fareValue: 0;

      this.errorMessage = '';

      if (!this.scheduleId || !this.travelClass || !this.trainNumber) {
        this.errorMessage =
          'Please select a train from the train search page.';
      }
    });
  }

  addPassenger(): void {

    if (this.passengers.length >= 6) {
      return;
    }

    this.passengers.push({
      passenger_name: '',
      age: 18,
      gender: 'Male'
    });
  }

  removePassenger(index: number): void {

    if (this.passengers.length > 1) {
      this.passengers.splice(index, 1);
    }
  }

  getTotalFare(): number {
    return this.fare * this.passengers.length;
  }

  validatePassengers(): boolean {

    for (const passenger of this.passengers) {

      if (!passenger.passenger_name.trim()) {
        this.errorMessage = 'Please enter all passenger names.';
        return false;
      }

      if (
        !Number.isInteger(Number(passenger.age)) ||
        passenger.age < 1 ||
        passenger.age > 120
      ) {
        this.errorMessage = 'Please enter a valid passenger age.';
        return false;
      }

      if (!['Male', 'Female', 'Other'].includes(passenger.gender)) {
        this.errorMessage = 'Please select a valid gender.';
        return false;
      }
    }

    return true;
  }
confirmBooking(): void {

  this.errorMessage = '';

  if (!this.scheduleId || !this.travelClass) {
    this.errorMessage = 'Train details are missing.';
    return;
  }

  // Get currently logged-in user
  const currentUser = this.authService.getCurrentUser();

  if (!currentUser) {
    this.errorMessage = 'Please login before booking.';
    this.router.navigate(['/login']);
    return;
  }

  // Get logged-in user ID
  const userId = currentUser.user_id;

  if (!this.validatePassengers()) {
    return;
  }

  const request: BookingRequest = {
    user_id: userId,
    schedule_id: this.scheduleId,
    travel_class: this.travelClass,
    passengers: this.passengers.map(passenger => ({
      passenger_name: passenger.passenger_name.trim(),
      age: Number(passenger.age),
      gender: passenger.gender
    }))
  };

  this.loading = true;

  console.log('Booking request:', request);

  this.bookingService.createBooking(request).subscribe({

    next: (response: BookingResponse) => {

      this.bookingResult = response;
      this.loading = false;

      this.cdr.detectChanges();

    },

    error: (error) => {

      this.loading = false;

      this.errorMessage =
        error.error?.detail ||
        'Booking failed. Please try again.';

      this.cdr.detectChanges();

    }

  });
}  viewPNR(): void {

    if (!this.bookingResult?.pnr) {
      return;
    }

    this.router.navigate(['/pnr-status'], {
      queryParams: {
        pnr: this.bookingResult.pnr
      }
    });
  }
  
  searchTrains(): void {

    this.router.navigate(['/home']);

  }

}
