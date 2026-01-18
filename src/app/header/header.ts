import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrls: ['./header.scss'],
})
export class Header {
  isAuthenticated = true; // later bind to AuthService
  userInitials = 'JD';

  constructor(private router: Router) {}

  navigateHome(): void {
    this.router.navigate(['/']);
  }

  onAddProperty(): void {
    this.router.navigate(['/properties/new']);
  }

  onSavedListings(): void {
    this.router.navigate(['/saved']);
  }

  onRegister(): void {
    this.router.navigate(['/register']);
  }

  onLogin(): void {
    this.router.navigate(['/login']);
  }
}
