import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class authGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRoles = route.data['expectedRoles'];  // Array of roles
    const userRole = (this.authService.getUserRole() || '').trim().toLowerCase();

    console.log('Expected Roles:', expectedRoles);
    console.log('User Role:', userRole);

    // Check if user's role matches one of the expected roles
    if (expectedRoles.includes(userRole)) {
      return true;
    }

    // Redirect unauthorized users
    this.router.navigate(['/unauthorized']);
    return false;
  }
}
