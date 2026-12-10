
import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { TrainSearch } from './pages/train-search/train-search';

import { Admin } from './pages/admin/admin';
import { Trains } from './pages/admin/trains/trains';
import { Stations } from './pages/admin/stations/stations';
import { Routes as RouteManagement } from './pages/admin/routes/routes';
import { Schedules } from './pages/admin/schedules/schedules';

import { authGuard, adminGuard } from './guards/auth-guard';
import { Home } from './pages/home/home';
import { Booking } from './pages/booking/booking';
import { PnrStatus } from './pages/pnr-status/pnr-status';
import { MyBookings } from './pages/my-booking/my-booking';




export const routes: Routes = [
{
  path: 'login',
  component: Login
}, 
{
  path: 'train',
  component: TrainSearch
},

{
  path: 'register',
  component: Register
},

 {
    path: 'my-booking',
    component: MyBookings
  },

{
  path: 'home',
  component: Home,
  canActivate: [authGuard]
},
{
  path: 'booking',
  component: Booking,
  canActivate: [authGuard]
},
{
  path: 'pnr-status',
  component: PnrStatus,
  canActivate: [authGuard]
},

  {
    path: 'admin',
    component: Admin,
    canActivate: [adminGuard]
  },

  {
    path: 'admin/trains',
    component: Trains,
    canActivate: [adminGuard]
  },

  {
    path: 'admin/stations',
    component: Stations,
    canActivate: [adminGuard]
  },

  {
    path: 'admin/routes',
    component: RouteManagement,
    canActivate: [adminGuard]
  },

  {
    path: 'admin/schedules',
    component: Schedules,
    canActivate: [adminGuard]
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'login'
  }               

];
