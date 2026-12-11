
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private api = 'https://railway-ticket-booking-api.onrender.com/api/admin';

  constructor(private http: HttpClient) {}

  // TRAIN APIs

  getTrains(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/trains/`);
  }

  createTrain(data: any): Observable<any> {
    return this.http.post(`${this.api}/trains/`, data);
  }

  updateTrain(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.api}/trains/${id}`, data);
  }

activateTrain(id: number): Observable<any> {
  return this.http.patch(
    `${this.api}/trains/${id}`,
    { is_active: true }
  );
}

deactivateTrain(id: number): Observable<any> {
  return this.http.patch(
    `${this.api}/trains/${id}`,
    { is_active: false }
  );
}

  // STATION APIs

  getStations(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/stations/`);
  }

  createStation(data: any): Observable<any> {
    return this.http.post(`${this.api}/stations/`, data);
  }

  updateStation(id: number, data: any): Observable<any> {
    return this.http.put(`${this.api}/stations/${id}`, data);
  }

  deleteStation(id: number): Observable<any> {
    return this.http.delete(`${this.api}/stations/${id}`);
  }

  // ROUTE APIs

  getRoutes(trainId: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.api}/trains/${trainId}/routes`
    );
  }

  addRoute(trainId: number, data: any): Observable<any> {
    return this.http.post(
      `${this.api}/trains/${trainId}/routes`,
      data
    );
  }

  deleteRoute(trainId: number, routeId: number): Observable<any> {
    return this.http.delete(
      `${this.api}/trains/${trainId}/routes/${routeId}`
    );
  }

  // RUNNING DAY APIs

  updateRunningDays(trainId: number, days: number[]) {
    return this.http.put(
      `${this.api}/trains/${trainId}/running-days`,
      { days }
    );
  }

  getRunningDays(trainId: number) {
    return this.http.get<number[]>(
      `${this.api}/trains/${trainId}/running-days`
    );
  }

  // SCHEDULE APIs

  generateSchedules(trainId: number, data: any) {
    return this.http.post(
      `${this.api}/schedules/generate/${trainId}`,
      data
    );
  }

  getSchedules(trainId: number) {
    return this.http.get<any[]>(
      `${this.api}/schedules/${trainId}`
    );
  }
}
