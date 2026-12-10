
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  BookingService,
  PnrResponse
} from '../../services/booking';


@Component({
  selector: 'app-pnr-status',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pnr-status.html',
  styleUrl: './pnr-status.scss'
})
export class PnrStatus implements OnInit {

  pnr = '';

  booking: PnrResponse | null = null;
  loading = false;
  errorMessage = '';
  constructor(
    private bookingService: BookingService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {

    this.route.queryParamMap.subscribe(params => {

      const pnr = params.get('pnr');

      if (pnr) {
        this.pnr = pnr.toUpperCase();
        this.searchPNR();
      }

    });
  }

  searchPNR(): void {

    this.errorMessage = '';
    this.booking = null;

    if (!this.pnr.trim()) {
      this.errorMessage = 'Please enter your PNR number.';
      return;
    }
    
    this.bookingService.getPnr(this.pnr.trim()).subscribe({
      next: (response) => {
        this.booking = response;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.detail ||
          'Unable to retrieve booking details. Please check your PNR.';
      }
    });

  }

  getStatusClass(): string {

    if (!this.booking) {
      return '';
    }

    const status = this.booking.booking_status.toUpperCase();

    if (status === 'CONFIRMED') {
      return 'confirmed';
    }

    if (status === 'CANCELLED') {
      return 'cancelled';
    }

    return 'pending';
  }

}
