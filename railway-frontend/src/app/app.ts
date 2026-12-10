import { Component } from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import { Location } from '@angular/common';
import { AuthService } from './services/auth';

import { CommonModule } from '@angular/common';

@Component({

  selector: 'app-root',

  standalone: true,

  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],

  styleUrl: './app.scss',

  templateUrl: './app.html'

})

export class App {
  userId: number | null = null;
  userName = '';
  errorMessage = '';

constructor(
  private location: Location,
  private authService: AuthService

) {}

ngOnInit(): void {
  this.loadUserData();
  const currentUser = this.authService.getCurrentUser();
  if (!currentUser) {
    this.errorMessage = 'Please login to view your bookings.';
    return;
  }
  this.userId = currentUser.user_id;
  this.userName = currentUser.full_name;
  console.log('Logged-in User ID:', this.userId);
  console.log('Logged-in User Name:', this.userName);
 
}
loadUserData(): void {
  const currentUser = this.authService.getCurrentUser();  
  if (!currentUser) {
  this.errorMessage = 'Please login to view your bookings.';
  return;
}
  this.userId = currentUser.user_id;
  this.userName = currentUser.full_name;
  console.log('Logged-in User ID:', this.userId);
  console.log('Logged-in User Name:', this.userName);
 
}

canGoBack = true;
canGoForward = true;

goBack(): void {
  this.location.back();
}

goForward(): void {
  this.location.forward();
}


  userMenuOpen = false;
  login=false;

  toggleUserMenu(): void {
    this.loadUserData()
    this.userMenuOpen = !this.userMenuOpen;

  }

  closeUserMenu(): void {
    this.loadUserData();
    this.userMenuOpen = false;

  }

  logout(): void {

    this.loadUserData();
    this.userMenuOpen = false;
    this.login =false;

    // Connect your login/logout authentication here.

  }

}