import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoanService } from '../../services/loan.service';

@Component({
  selector: 'app-view-loan-details',
  templateUrl: './view-loan-details.component.html',
  styleUrls: ['./view-loan-details.component.css']
})
export class ViewLoanDetailsComponent implements OnInit {
  loanForm: FormGroup;
  loans: any[] = [];
  isLoading = false;
  errorMessage = '';
  selectedLoanId: number | null = null;

  constructor(private fb: FormBuilder, private loanService: LoanService) {
    this.loanForm = this.fb.group({
      userId: ['', Validators.required]
    });
  }

  ngOnInit(): void { }

  searchLoans() {
    if (this.loanForm.invalid) {
      this.errorMessage = 'User ID is required';
      return;
    }
    this.errorMessage = '';
    this.isLoading = true;
    const userId = this.loanForm.value.userId;

    this.loanService.getLoansByUserId(userId).subscribe(
      (response: any) => {
        this.loans = response.data;
        this.isLoading = false;
        if (this.loans.length === 0) {
          this.errorMessage = 'No loans found for this user.';
        }
      },
      (error) => {
        this.isLoading = false;
        this.errorMessage = 'Error fetching loan details.';
      }
    );
  }

  toggleRepaymentTable(loanId: number) {
    this.selectedLoanId = this.selectedLoanId === loanId ? null : loanId;
  }
}

