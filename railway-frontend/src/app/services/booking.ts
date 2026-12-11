
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PassengerRequest {
  passenger_name: string;
  age: number;
  gender: string;
}

export interface BookingRequest {
  user_id: number;
  schedule_id: number;
  travel_class: string;
  passengers: PassengerRequest[];
}

export interface UserBooking {

  booking_id: number;
  pnr: string;
  booking_status: string;

  train_id: number;
  train_number: string;
  train_name: string;

  schedule_id: number;
  journey_date: string;

  travel_class: string;
  total_fare: number;

  passengers: {
    name: string;
    age: number;
    gender: string;
    seat_number: string | null;
  }[];

}
export interface BookingResponse {
  message: string;
  pnr: string;
  booking_id: number;
  total_fare: number;
  status: string;
}

export interface PnrResponse {
  pnr: string;
  booking_status: string;
  travel_class: string;
  total_fare: number;
  train_name: string;
  passengers: {
    name: string;
    age: number;
    gender: string;
    seat_number: string | null;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {

  private apiUrl = 'https://railway-ticket-booking-api.onrender.com/api/bookings';

  constructor(private http: HttpClient) {}

  createBooking(
    data: BookingRequest
  ): Observable<BookingResponse> {

    return this.http.post<BookingResponse>(
      `${this.apiUrl}/create`,
      data
    );
  }

  getUserBookings(userId: number): Observable<UserBooking[]> {

  return this.http.get<UserBooking[]>(
    `${this.apiUrl}/user/${userId}`
  );

}

  getPnr(pnr: string): Observable<PnrResponse> {

    return this.http.get<PnrResponse>(
      `${this.apiUrl}/pnr/${encodeURIComponent(pnr.trim())}`
    );
  }

}
