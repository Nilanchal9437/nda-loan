import { Component, OnInit } from '@angular/core';
import { LoanService } from '../../services/loan.service';  // Import the EmiService
import { DatePipe } from '@angular/common';  // Import DatePipe for formatting

@Component({
  selector: 'app-emi-receipt',
  templateUrl: './emi-receipt.component.html',
  styleUrls: ['./emi-receipt.component.css']
})
export class EmiReceiptComponent implements OnInit {
  userId = '';
  searchDate = '';
  errorMessage = '';
  emiDetails: any;
  currentDate: string;

  constructor(
    private loanService: LoanService,
    private datePipe: DatePipe
  ) {
    this.currentDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy') || '';
  }

  ngOnInit(): void { }

  searchUser() {
    if (!this.userId.trim()) {
      this.errorMessage = 'Both User ID and Date are required';
      this.emiDetails = null;
      return;
    }

    this.loanService.getEmiPaidDetails(this.searchDate, this.userId).subscribe(
      (response) => {
        if (response.data.total_emi_amount === 0 && response.data.loans.length === 0) {
          this.errorMessage = 'No EMI records found for the given user and date.';
          this.emiDetails = null;
        } else {
          this.errorMessage = '';
          this.emiDetails = response.data;
        }
        console.log('EMI Paid Details:', this.emiDetails);
      },
      (error) => {
        console.error('Error fetching EMI details', error);
        this.errorMessage = 'Failed to fetch EMI details. Please try again.';
        this.emiDetails = null;
      }
    );
  }
}
