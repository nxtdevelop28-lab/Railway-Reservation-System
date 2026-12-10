
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, Subscription, debounceTime, distinctUntilChanged, switchMap, of, catchError } from 'rxjs';
import { TrainService, Station, TrainSearchResult, TrainClass } from '../../services/train';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit, OnDestroy {

  source = '';
  destination = '';
  journeyDate = '';

  selectedSource: Station | null = null;
  selectedDestination: Station | null = null;

  sourceStations: Station[] = [];
  destinationStations: Station[] = [];

  trains: TrainSearchResult[] = [];

  loading = false;
  searchingStations = false;
  searched = false;

  errorMessage = '';

  private sourceSubject = new Subject<string>();
  private destinationSubject = new Subject<string>();
  private subscriptions = new Subscription();

  constructor(
    private trainService: TrainService,
    private router: Router
  ) {}

  ngOnInit(): void {

    this.subscriptions.add(
      this.sourceSubject.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(query => {
          if (query.trim().length < 2) {
            return of([]);
          }

          return this.trainService.searchStations(query).pipe(
            catchError(() => of([]))
          );
        })
      ).subscribe(stations => {
        this.sourceStations = stations;
      })
    );

    this.subscriptions.add(
      this.destinationSubject.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(query => {
          if (query.trim().length < 2) {
            return of([]);
          }

          return this.trainService.searchStations(query).pipe(
            catchError(() => of([]))
          );
        })
      ).subscribe(stations => {
        this.destinationStations = stations;
      })
    );
  }

  onSourceChange(value: string): void {
    this.selectedSource = null;
    this.sourceStations = [];
    this.sourceSubject.next(value);
  }

  onDestinationChange(value: string): void {
    this.selectedDestination = null;
    this.destinationStations = [];
    this.destinationSubject.next(value);
  }

  selectSource(station: Station): void {
    this.selectedSource = station;
    this.source = `${station.station_name} (${station.station_code})`;
    this.sourceStations = [];
  }

  selectDestination(station: Station): void {
    this.selectedDestination = station;
    this.destination = `${station.station_name} (${station.station_code})`;
    this.destinationStations = [];
  }

  swapStations(): void {
    const oldSource = this.selectedSource;
    const oldDestination = this.selectedDestination;

    this.selectedSource = oldDestination;
    this.selectedDestination = oldSource;

    this.source = oldDestination
      ? `${oldDestination.station_name} (${oldDestination.station_code})`
      : '';

    this.destination = oldSource
      ? `${oldSource.station_name} (${oldSource.station_code})`
      : '';

    this.sourceStations = [];
    this.destinationStations = [];
  }

  searchTrains(): void {

    this.errorMessage = '';
    this.trains = [];
    this.searched = false;

    if (!this.selectedSource || !this.selectedDestination) {
      this.errorMessage = 'Please select source and destination stations.';
      return;
    }

    if (
      this.selectedSource.station_code ===
      this.selectedDestination.station_code
    ) {
      this.errorMessage = 'Source and destination cannot be the same.';
      return;
    }

    if (!this.journeyDate) {
      this.errorMessage = 'Please select journey date.';
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (new Date(this.journeyDate + 'T00:00:00') < today) {
      this.errorMessage = 'Journey date cannot be in the past.';
      return;
    }

    this.loading = true;

    this.trainService.searchTrains(
      this.selectedSource.station_code,
      this.selectedDestination.station_code,
      this.journeyDate
    ).subscribe({

      next: (response) => {
        this.trains = response;
        this.searched = true;
        this.loading = false;
      },

      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.detail || 'Unable to search trains.';
      }

    });
  }


selectedTrainId: number | null = null;

// Expand or collapse train details
toggleTrain(train: TrainSearchResult): void {

  if (this.selectedTrainId === train.schedule_id) {
    this.selectedTrainId = null;
  } else {
    this.selectedTrainId = train.schedule_id;
  }

}

// Book a particular travel class
bookTrain(
  train: TrainSearchResult,
  selectedClass: TrainClass
): void {

  this.router.navigate(['/booking'], {

    queryParams: {

      schedule_id: train.schedule_id,

      travel_class: selectedClass.travel_class,

      train_number: train.train_number,

      train_name: train.train_name,

      journey_date: train.journey_date,

      fare: selectedClass.fare,

      source: train.source.station_name,

      destination: train.destination.station_name,

      departure_time: train.source.departure_time,

      arrival_time: train.destination.arrival_time

    }

  });

}

  getMinimumDate(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
