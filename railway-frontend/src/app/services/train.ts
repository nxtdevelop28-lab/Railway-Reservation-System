
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Station interface
export interface Station {
  station_id: number;
  station_code: string;
  station_name: string;
  city: string;
  state: string;
}

// Train class interface


export interface TrainClass {

  inventory_id: number;
  travel_class: string;
  total_seats: number;
  available_seats: number;
  fare: number;

}

export interface TrainSearchResult {

  train_id: number;
  train_number: string;
  train_name: string;

  schedule_id: number;
  journey_date: string;

  source: {
    station_code: string;
    station_name: string;
    departure_time: string;
  };

  destination: {
    station_code: string;
    station_name: string;
    arrival_time: string;
  };

  classes: TrainClass[];

}


@Injectable({
  providedIn: 'root'
})
export class TrainService {

  private apiUrl = 'https://railway-ticket-booking-api.onrender.com/api';

  constructor(private http: HttpClient) {}

  // 1. Search stations
  searchStations(query: string): Observable<Station[]> {

    const params = new HttpParams()
      .set('q', query);

    return this.http.get<Station[]>(
      `${this.apiUrl}/stations/search`,
      { params }
    );
  }

  // 2. Search trains by source, destination and date
  

searchTrains(
  source?: string,
  destination?: string,
  journeyDate?: string
): Observable<TrainSearchResult[]> {

  let params = new HttpParams();

  if (source) {
    params = params.set('source_station_code', source);
  }

  if (destination) {
    params = params.set('destination_station_code', destination);
  }

  if (journeyDate) {
    params = params.set('journey_date', journeyDate);
  }

  console.log('API URL:', 
    `${this.apiUrl}/trains/search?${params.toString()}`
  );

  return this.http.get<TrainSearchResult[]>(
    `${this.apiUrl}/trains/search`,
    { params }
  );
}

  // 3. Get all trains
  getAllTrains(): Observable<TrainSearchResult[]> {

    return this.http.get<TrainSearchResult[]>(
      `${this.apiUrl}/trains`
    );
  }

  
}
