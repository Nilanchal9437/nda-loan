// forgot-password.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  step: number = 1;
  emailForm: FormGroup;
  otpForm: FormGroup;
  newPasswordForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]]
    });
    this.newPasswordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

  // Step 1: Submit Email
  submitEmail() {
    if (this.emailForm.valid) {
      const email = this.emailForm.value.email;
      this.authService.sendOtp(email).subscribe({
        next: () => {
          this.step = 2;
        },
        error: (err) => {
          this.errorMessage = err.error.message || 'Failed to send OTP';
        }
      });
    }
  }

  // Step 2: Submit OTP
  submitOtp() {
    if (this.otpForm.valid) {
      const otp = this.otpForm.value.otp;
      this.authService.verifyOtp(otp).subscribe({
        next: () => {
          this.step = 3;
        },
        error: (err) => {
          this.errorMessage = err.error.message || 'Invalid OTP';
        }
      });
    }
  }

  // Step 3: Submit New Password
  submitNewPassword() {
    if (this.newPasswordForm.valid) {
      const { password, confirmPassword } = this.newPasswordForm.value;
      if (password !== confirmPassword) {
        this.errorMessage = 'Passwords do not match';
        return;
      }
      this.authService.resetPassword(password).subscribe({
        next: () => {
          alert('Password reset successful');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.errorMessage = err.error.message || 'Failed to reset password';
        }
      });
    }
  }
}