import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  loginForm: FormGroup;
  signUpForm: FormGroup;
  isLoginMode = true;
  passwordVisible = false;
  errorMessage = '';
  loading = false; // Loader state

  constructor(
    private authService: AuthService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.signUpForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  switchToSignUp(event: Event) {
    event.preventDefault();
    this.isLoginMode = false;
    this.resetLoginForm();

  }

  switchToLogin(event: Event) {
    event.preventDefault();
    this.isLoginMode = true;
    this.resetSingupForm();
  }

  resetLoginForm() {
    this.loginForm.reset();
    this.errorMessage = '';
  }

  resetSingupForm() {
    this.signUpForm.reset();
    this.errorMessage = '';
  }

  onLogin() {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }
    this.loading = true;
    this.authService.login(this.loginForm.value).subscribe(
      (response) => {
        const token = response.access_token;
        localStorage.setItem('token', token);
        this.authService.getUserDetails(token).subscribe(
          (userDetails) => {
            const { status, role } = userDetails;
            if (status !== 'active') {
              this.errorMessage = `Login failed. Your account status is "${status}".`;
              this.loading = false;
              return;
            }
            const normalizedRole = role.trim().toLowerCase();
            localStorage.setItem('role', normalizedRole);
            this.loading = false;
            if (normalizedRole === 'super' || normalizedRole === 'admin') {
              this.router.navigate(['/admin-dashboard']);
            } else if (normalizedRole === 'user') {
              this.router.navigate(['/admin-dashboard']);
            } else {
              this.router.navigate(['/unauthorized']);
            }
          },
          (error) => {
            console.error('Failed to fetch user details', error);
            this.errorMessage = 'Failed to fetch user details. Please try again.';
            this.loading = false;
          }
        );
      },
      (error) => {
        console.error('Login failed', error);
        this.errorMessage = 'Login failed. Please check your credentials.';
        this.loading = false;
      }
    );
  }
  
  

  onSignUp() {
    if (this.signUpForm.invalid) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }
    this.loading = true;
    this.authService.signUp(this.signUpForm.value).subscribe(
      (response) => {
        console.log('Sign-up successful', response);
        this.errorMessage = '';
        this.loading = false;
        this.router.navigate(['/welcome']);
      },
      (error) => {
        console.error('Sign-up failed', error);
        this.errorMessage = 'Sign-up failed. Please try again.';
        this.loading = false;
      }
    );
  }

  navigateTo(route: string) {
    this.router.navigate([`${route}`]);
  }
}
