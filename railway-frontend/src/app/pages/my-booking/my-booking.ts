import { Component, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import {
  BookingService,
  UserBooking
} from '../../services/booking';

@Component({

  selector: 'my-booking',

  standalone: true,

  imports: [CommonModule],

  templateUrl: './my-booking.html',

  styleUrl: './my-booking.scss'

})

export class MyBookings implements OnInit {

  userId: number | null = null;
  userName = '';
  bookings: UserBooking[] = [];
  loading = false;
  errorMessage = '';
  expandedBookingId: number | null = null;

  constructor(

    private bookingService: BookingService,
    private router: Router,
    private authService: AuthService

  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.errorMessage = 'Please login to view your bookings.';
      return;
    }
    this.userId = currentUser.user_id;
    this.userName = currentUser.full_name;
    console.log('Logged-in User ID:', this.userId);
    console.log('Logged-in User Name:', this.userName);
    this.loadBookings();
    }

    loadBooking() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.errorMessage = 'Please login to view your bookings.';
      return;
    }
    this.userId = currentUser.user_id;
    this.userName = currentUser.full_name;
    this.loading = true;
    this.errorMessage = '';
    this.bookingService.getUserBookings(this.userId).subscribe({
      next: data => this.bookings = data,
      
    });
  }

  loadBookings(): void {
    if (this.userId === null) {
    return;
    }
    this.loading = true;

    this.errorMessage = '';

    this.bookingService.getUserBookings(this.userId)
      .subscribe({

        next: (response) => {

          this.bookings = response;

          this.loading = false;

        },

        error: (error) => {

          console.error('Booking history error:', error);

          this.errorMessage =
            error.error?.detail ||
            'Unable to load booking history.';

          this.loading = false;

        }

      });

  }

  get confirmedCount(): number {

    return this.bookings.filter(
      b => b.booking_status === 'CONFIRMED'
    ).length;

  }

  get completedCount(): number {

    return this.bookings.filter(
      b => b.booking_status === 'COMPLETED'
    ).length;

  }

  toggleDetails(bookingId: number): void {

    this.expandedBookingId =
      this.expandedBookingId === bookingId
        ? null
        : bookingId;

  }

  viewPNR(pnr: string): void {

    this.router.navigate(['/pnr-status'], {

      queryParams: { pnr }

    });

  }

  searchTrains(): void {

    this.router.navigate(['/home']);

  }

}