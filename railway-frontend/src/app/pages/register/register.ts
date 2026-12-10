
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html'
})
export class Register {

  full_name = '';
  email = '';
  password = '';
  phone = '';

  error = '';
  success = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  register() {

    this.error = '';
    this.success = '';

    this.authService.register({
      full_name: this.full_name,
      email: this.email,
      password: this.password,
      phone: this.phone
    }).subscribe({

      next: () => {

        this.success = 'Registration successful!';

        this.router.navigate(['/login']);

      },

      error: (err) => {

        this.error =
          err.error?.detail || 'Registration failed';

      }

    });

  }
}
