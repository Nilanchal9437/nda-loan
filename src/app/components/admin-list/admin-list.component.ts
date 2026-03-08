import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

// Define the interface for the admin data
interface Admin {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string | null; // Optional, as it can be null
  created_at: string;
  updated_at: string;
  role: string;
  status?: string | null; // Optional, as it can be null
  details?: string | null; // Optional, as it can be null
}

@Component({
  selector: 'app-admin-list',
  templateUrl: './admin-list.component.html',
  styleUrls: ['./admin-list.component.css'],
})
export class AdminListComponent implements OnInit {
  selectedRoute: string = '';
  adminList: Admin[] = [];
  isModalOpen: boolean = false;
  selectedAdminId: number | null = null;
  newPassword: string = '';
  confirmPassword: string = '';
  showNewPassword: boolean = false;
  showConfirmPassword: boolean = false;


  constructor(private authService: AuthService, private route: ActivatedRoute,) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.selectedRoute = params['data'];
    })
    this.loadAdminList();
  }

  loadAdminList(): void {
    if (this.selectedRoute === 'admin-list') {
      this.authService.getAdminList().subscribe(
        (response: { message: string; data: Admin[] }) => {
          console.log('Admin list response:', response);
          this.adminList = response.data; // Extract the 'data' array from the response
        },
        (error) => {
          console.error('Error loading admin list', error);
        }
      );

    } else if (this.selectedRoute === 'user-list') {
      this.authService.getUsersList().subscribe(
        (response: { message: string; data: Admin[] }) => {
          console.log('Admin list response:', response);
          this.adminList = response.data; // Extract the 'data' array from the response
        },
        (error) => {
          console.error('Error loading admin list', error);
        }
      );

    }

  }

  // Open the custom modal
  openResetPasswordModal(adminId: number): void {
    this.selectedAdminId = adminId;
    this.newPassword = '';
    this.confirmPassword = '';
    this.isModalOpen = true;
  }

  // Close the custom modal
  closeModal(): void {
    this.isModalOpen = false;
    this.selectedAdminId = null;
    this.newPassword = '';
    this.confirmPassword = '';
  }

  // Toggle visibility of the password fields
  togglePasswordVisibility(field: 'new' | 'confirm'): void {
    if (field === 'new') {
      this.showNewPassword = !this.showNewPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  // Validate password
  validatePassword(): boolean {
    const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordPattern.test(this.newPassword);
  }

  // Submit new password to the backend
  submitNewPassword(): void {
    if (!this.validatePassword()) {
      alert(
        'Password must be at least 8 characters long, include at least one letter, one number, and one special character.'
      );
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (this.selectedRoute === 'admin-list') {
      this.authService
        .resetAdminPassword(this.selectedAdminId!, this.newPassword)
        .subscribe(
          (response) => {
            console.log('Password reset successful:', response);
            alert('Password reset successful!');
            this.closeModal(); // Close the modal
          },
          (error) => {
            console.error('Error resetting password:', error);
            alert('Failed to reset password. Try again.');
          }
        );

    } else if (this.selectedRoute === 'user-list') {

      this.authService
        .resetUserPassword(this.selectedAdminId!, this.newPassword)
        .subscribe(
          (response) => {
            console.log('Password reset successful:', response);
            alert('Password reset successful!');
            this.closeModal(); // Close the modal
          },
          (error) => {
            console.error('Error resetting password:', error);
            alert('Failed to reset password. Try again.');
          }
        );
    }
  }


  // Handle the status change and send it to the backend
  onStatusChange(adminId: number, event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (target) {
      const newStatus = target.value;
      this.authService.updateAdminStatus(adminId, newStatus).subscribe(
        (response) => {
          console.log('Status updated successfully:', response);
          alert('Status updated successfully!');
        },
        (error) => {
          console.error('Error updating status:', error);
          alert('Failed to update status. Try again.');
        }
      );
    }
  }
}
