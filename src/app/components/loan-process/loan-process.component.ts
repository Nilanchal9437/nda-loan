import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoanService } from '../../services/loan.service';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-loan-process',
  templateUrl: './loan-process.component.html',
  styleUrls: ['./loan-process.component.css'],
})
export class LoanProcessComponent implements OnInit {
  userId: any = null;
  loanId: any = null;
  showEmptySearchMessage = false;
  searchQuery = '';
  userNotFound = false;
  userFound = false;
  loanForm: FormGroup;
  emiSchedule: any[] = [];
  calculated = false;
  totalLoanAmount = 0; // To store the total loan amount
  totalPayableAmount = 0; // To store the total payable amount
  loanDetails: any = {}; // To store loan details for display
  loading = false;
  minDate: string;

  constructor(
    private fb: FormBuilder,
    private loanService: LoanService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private notificationService: NotificationService,
  ) {
    // Updated form with emi_date control
    this.loanForm = this.fb.group({
      approve_amount: ['', [Validators.required, Validators.min(1)]],
      loan_type: ['', Validators.required],
      loan_term_months: ['', [Validators.required, Validators.min(1)]],
      interest_rate: ['', [Validators.required, Validators.min(0)]],
      processing_fees: ['', Validators.required],
      other_fees: ['', Validators.required],
      emi_date: ['', Validators.required], // EMI start date field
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

  // Calculate EMI Schedule and Total Payable Amount
  // onCalculate() {
  //   const { approve_amount, loan_term_months, interest_rate, processing_fees, other_fees, emi_date } =
  //     this.loanForm.value;

  //   const monthlyInterestRate = interest_rate / 12 / 100;
  //   const emiAmount =
  //     (approve_amount * monthlyInterestRate) /
  //     (1 - Math.pow(1 + monthlyInterestRate, -loan_term_months));

  //   this.emiSchedule = [];
  //   const startDate = new Date(emi_date); // Start date selected by the user

  //   // Populate EMI Schedule
  //   for (let i = 0; i < loan_term_months; i++) {
  //     const emiDate = new Date(startDate); // Copy the date
  //     emiDate.setMonth(emiDate.getMonth() + i); // Increment the month

  //     this.emiSchedule.push({
  //       emi_date: emiDate.toISOString().split('T')[0],
  //       emi_amount: emiAmount.toFixed(2),
  //       status: 'pending',
  //     });
  //   }

  //   // Calculate the total loan amount including fees
  //   this.totalLoanAmount = approve_amount + processing_fees + other_fees;
  //   this.totalPayableAmount = emiAmount * loan_term_months + processing_fees + other_fees;

  //   // Calculate net disbursed amount (amount paid to user)
  //   const netDisbursedAmount = approve_amount - (processing_fees + other_fees);

  //   // Store loan details for display
  //   this.loanDetails = {
  //     approve_amount,
  //     processing_fees,
  //     other_fees,
  //     interestRate: interest_rate,
  //     totalLoanAmount: this.totalLoanAmount.toFixed(2),
  //     totalPayableAmount: this.totalPayableAmount.toFixed(2),
  //     emiAmount: emiAmount.toFixed(2),
  //     netDisbursedAmount: netDisbursedAmount.toFixed(2),
  //   };

  //   this.calculated = true;
  // }
  
  onCalculate() {
    const { approve_amount, loan_term_months, interest_rate, processing_fees, other_fees, emi_date } = this.loanForm.value;
  
    const monthlyInterestRate = interest_rate / 12 / 100;
    const emiAmount =
      (approve_amount * monthlyInterestRate) /
      (1 - Math.pow(1 + monthlyInterestRate, -loan_term_months));
  
    this.emiSchedule = [];
    const startDate = new Date(emi_date); // Start date selected by the user
    let remainingPrincipal = approve_amount;
  
    // Populate EMI Schedule
    for (let i = 0; i < loan_term_months; i++) {
      const emiDate = new Date(startDate); // Copy the date
      emiDate.setMonth(emiDate.getMonth() + i); // Increment the month
  
      // Calculate interest recover and install recover
      const interestRecover = remainingPrincipal * monthlyInterestRate;
      const installRecover = emiAmount - interestRecover;
  
      // Update remaining principal
      remainingPrincipal -= installRecover;
  
      // Ensure no negative balance due
      const balanceDue = Math.max(remainingPrincipal, 0);
  
      this.emiSchedule.push({
        emi_date: emiDate.toISOString().split('T')[0],
        emi_amount: emiAmount.toFixed(2),
        interest_recover: interestRecover.toFixed(2),
        install_recover: installRecover.toFixed(2),
        balance_due: balanceDue.toFixed(2),
        status: 'pending',
      });
    }
  
    // Calculate the total loan amount including fees
    this.totalLoanAmount = approve_amount + processing_fees + other_fees;
    this.totalPayableAmount = emiAmount * loan_term_months + processing_fees + other_fees;
  
    // Calculate net disbursed amount (amount paid to user)
    const netDisbursedAmount = approve_amount - (processing_fees + other_fees);
  
    // Store loan details for display
    this.loanDetails = {
      approve_amount,
      processing_fees,
      other_fees,
      interestRate: interest_rate,
      totalLoanAmount: this.totalLoanAmount.toFixed(2),
      totalPayableAmount: this.totalPayableAmount.toFixed(2),
      emiAmount: emiAmount.toFixed(2),
      netDisbursedAmount: netDisbursedAmount.toFixed(2),
    };
  
    this.calculated = true;
  }
  
  onSubmit() {
    if (this.loanForm.invalid || !this.calculated) return;

    this.loading = true;

    const loanInterest = this.loanForm.value.interest_rate;
    const principalAmount = this.loanForm.value.approve_amount;

    const loanDetails = {
      ...this.loanForm.value,
      user_id: this.userId,
    };

    this.loanService.loanRequest(loanDetails).subscribe(
      (response) => {
        this.loanId = response.data.id;

        this.emiSchedule = this.emiSchedule.map((emi) => ({
          ...emi,
          loan_id: this.loanId,
          principal: principalAmount.toFixed(2),
          interest: loanInterest.toFixed(2),
        }));

        this.loanService.saveRepaymentSchedule(this.emiSchedule).subscribe(
          (scheduleResponse) => {
            this.loading = false;
            this.notificationService.showSuccess('Loan process and EMI schedule saved successfully');
            this.loanForm.reset();
            this.calculated = false;
            this.userFound = false;
            this.searchQuery = '';
          },
          (scheduleError) => {
            this.loading = false;
            console.error('Error saving EMI schedule', scheduleError);
            this.notificationService.showError('Failed to save EMI schedule');
          }
        );
      },
      (error) => {
        this.loading = false;
        console.error('Error saving loan form data', error);
        this.notificationService.showError('Failed to save loan form data');
      }
    );
  }
}
