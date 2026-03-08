import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {
  isSidebarClosed = false;
  isProfileMenuOpen = false;
  isRecoverySubmenuOpen = false;

  userRole: string = ''; // To store the user's role
  canAccessAdminList = false;
  canAccessDepartment = false;
  userAccess = false;

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit(): void {
    this.userRole = (localStorage.getItem('role') || '').trim().toLowerCase();
    this.setNavigationPermissions();
  }

  toggleSidebar() {
    this.isSidebarClosed = !this.isSidebarClosed;
  }

  toggleProfileMenu(event: MouseEvent) {
    event.stopPropagation();
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  toggleSubmenu(menu: string, event: MouseEvent) {
    event.stopPropagation();
    if (menu === 'recovery') {
      this.isRecoverySubmenuOpen = !this.isRecoverySubmenuOpen;
    }
  }

  navigateTo(route: string) {
    this.router.navigate([`/admin-dashboard/${route}`],{queryParams:{data:route}});
  }
  

  viewProfile(){}

  logout() {
    this.authService.logout();
    console.log('Logging out...');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    this.isProfileMenuOpen = false;
    this.isRecoverySubmenuOpen = false;
  }

  // Set navigation permissions based on the role
  private setNavigationPermissions() {
    if (this.userRole === 'super') {
      this.canAccessAdminList = true;
      this.canAccessDepartment = true;
      this.userAccess = true;
    } else if (this.userRole === 'admin') {
      this.canAccessAdminList = false;
      this.canAccessDepartment = true;
      this.userAccess = true;
    } else if (this.userRole === 'user') {
      this.canAccessAdminList = false;
      this.canAccessDepartment = false;
      this.userAccess = false;
    }
  }
}
