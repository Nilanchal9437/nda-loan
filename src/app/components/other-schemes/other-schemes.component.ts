import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoanService } from '../../services/loan.service';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-other-schemes',
  templateUrl: './other-schemes.component.html',
  styleUrls: ['./other-schemes.component.css']
})
export class OtherSchemesComponent implements OnInit {
  userId: any = null;
  showEmptySearchMessage = false;
  searchQuery = '';
  userNotFound = false;
  userFound = false;
  schemesForm: FormGroup;
  loading = false;
  minDate: string;

  constructor(
    private fb: FormBuilder,
    private loanService: LoanService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private notificationService: NotificationService,
  ) {
    
    this.schemesForm = this.fb.group({
      commDeposit: this.fb.group({
        amount: ['', [Validators.required, Validators.min(1)]],
        status: ['', Validators.required],
        emi_date: ['', Validators.required],
      }),
      share: this.fb.group({
        amount: ['', [Validators.required, Validators.min(1)]],
        status: ['', Validators.required],
        emi_date: ['', Validators.required],
      }),
      suretyFirst: this.fb.group({
        amount: ['', [Validators.required, Validators.min(1)]],
        status: ['', Validators.required],
        emi_date: ['', Validators.required],
      }),
      suretySecond: this.fb.group({
        amount: ['', [Validators.required, Validators.min(1)]],
        status: ['', Validators.required],
        emi_date: ['', Validators.required],
      }),
    });

    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
  }

  ngOnInit() {
    // Check for the email query parameter
    this.route.queryParams.subscribe((params) => {
      if (params['email']) {
        this.searchQuery = params['email'];
      }
    });
  }

  // Search for user by ID
  onSearchUser() {
    if (!this.searchQuery.trim()) {
      this.userNotFound = false;
      this.userFound = false;
      this.showEmptySearchMessage = true;
      return;
    }
    this.loading = true;
    this.showEmptySearchMessage = false;
    this.authService.searchUserByEmail(this.searchQuery).subscribe(
      (response) => {
        this.loading = false;
        if (response && response.data && response.data.length === 0) {
          this.userNotFound = true;
          this.userFound = false;
        } else if (response && response.data && response.data.length > 0) {
          this.userFound = true;
          this.userNotFound = false;
          this.userId = response.data[0].details.user_id;
        }
      },
      (error) => {
        this.loading = false;
        console.error('Error searching user:', error);
        this.userNotFound = true;
        this.userFound = false;
      }
    );
  }

  onSearchQueryChange() {
    if (this.searchQuery.trim()) {
      this.showEmptySearchMessage = false; // Remove error message when input is provided
    }
  }
  
  onSubmit() {
    if (this.schemesForm.valid) {
      this.loading = true;
      const formData = this.schemesForm.value;
      console.log(formData)

      this.loanService.submitSchemesData(formData).subscribe(
        (response) => {
          this.loading = false;
          this.notificationService.showSuccess('Data submitted successfully!');
        },
        (error) => {
          this.loading = false;
          this.notificationService.showError('Failed to submit data.');
          console.error('Submission error:', error);
        }
      );
    } else {
      this.notificationService.showError('Please fill out all required fields.');
    }
  }

}
