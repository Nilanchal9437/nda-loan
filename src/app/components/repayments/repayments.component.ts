import { Component } from '@angular/core';
import { LoanService } from '../../services/loan.service';
import { DatePipe } from '@angular/common';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-repayments',
  templateUrl: './repayments.component.html',
  styleUrls: ['./repayments.component.css'],
})
export class RepaymentsComponent {
  user: any;
  message: any;
  userId = '';
  searchDate = '';
  emiList: any[] = [];
  confirmMsg: boolean = false;
  totalAmount = 0;
  otherSchemeList: any[] = [
    { id: 1, type: 'sd', amount: 0, selected: false },
    { id: 2, type: 'cd', amount: 0, selected: false },
    { id: 3, type: 's1', amount: 0, selected: false },
    { id: 3, type: 's2', amount: 0, selected: false },
  ];
  totalOtherSchemeAmount = 0;
  errorMessage = '';
  paymentCompleted = false;
  receiptDetails: any = {};
  emiDetails: any;
  currentDate: string;
  showReceipt = false;

  constructor(private loanService: LoanService, private notificationService: NotificationService, private datePipe: DatePipe) {
    this.currentDate = this.datePipe.transform(new Date(), 'dd/MM/yyyy') || '';
  }

  searchUser() {
    if (!this.userId.trim()) {
      this.errorMessage = 'Both User ID and Date are required';
      this.emiList = [];
      this.totalAmount = 0;
      this.paymentCompleted = false;
      return;
    }

    this.otherSchemeList.forEach((scheme) => {
      scheme.selected = false;
      scheme.partialAmount = 0;
    });
    this.totalOtherSchemeAmount = 0;

    this.loanService.getEmiDetails(this.userId, this.searchDate).subscribe(
      (response) => {
        this.message = response.message;

        if (response && response.data) {
          this.user = response.data.user_id;

          let totalExtraPayment = response.data.loans.reduce((sum: number, loan: any) => {
            return sum + loan.extra_payment.reduce((subSum: number, payment: any) => subSum + payment.amount, 0);
          }, 0);

          console.log("Total Extra Payment for Pending EMIs:", totalExtraPayment);

          this.emiList = response.data.loans.flatMap((loan: any) => {
            console.log("Loan ID:", loan.id);

            return loan.repayment.map((emi: any) => {
              console.log("Repayment ID:", emi.id, "Status:", emi.status);

              let extraPayment = 0;
              if (emi.status === 'pending') {
                extraPayment = totalExtraPayment;
              }

              console.log("Final extra amount added for", emi.status, ":", extraPayment);

              return {
                ...emi,
                loan_type: loan.loan_type,
                total_emi_amount: emi.emi_amount + extraPayment,
                selected: false,
                partialAmount: 0,
              };
            });
          });

          console.log("Final EMI List:", this.emiList);
        } else {
          this.emiList = [];
        }

        this.errorMessage = '';
        this.updateTotalAmount();
        this.paymentCompleted = false;
      },
      (error) => {
        console.error('User not found', error);
        this.errorMessage = 'User not found or no EMI records available for the given date.';
        this.emiList = [];
        this.totalAmount = 0;
        this.paymentCompleted = false;
      }
    );
  }

  updateTotalAmount() {
    this.totalAmount = this.emiList
      .filter((emi) => emi.selected)
      .reduce((sum, emi) => sum + (emi.partialAmount > 0 ? emi.partialAmount : emi.total_emi_amount), 0);

    this.totalOtherSchemeAmount = this.otherSchemeList
      .filter((scheme) => scheme.selected)
      .reduce((sum, scheme) => sum + (scheme.partialAmount > 0 ? scheme.partialAmount : scheme.amount), 0);
  }

  checkout() {
    const selectedEmis = this.emiList.filter((emi) => emi.selected);
    const selectedSchemes = this.otherSchemeList.filter((scheme) => scheme.selected);

    if (selectedEmis.length === 0 && selectedSchemes.length === 0) {
      alert('Please select at least one item for payment.');
      return;
    }

    let paymentSuccessCount = 0;
    let totalPayments = (selectedEmis.length > 0 ? 1 : 0) + (selectedSchemes.length > 0 ? 1 : 0);
    const emiPaymentDetails = selectedEmis
      .map((emi) => ({
        emiId: emi.id,
        paidAmount: emi.partialAmount > 0 ? emi.partialAmount : emi.total_emi_amount,
        status: emi.partialAmount > 0 ? 'partial' : 'confirm',
      }));
    const schemePaymentDetails = selectedSchemes
      .map((scheme) => ({
        type: scheme.type,
        amount: scheme.partialAmount > 0 ? scheme.partialAmount : scheme.amount,
        date: new Date().toISOString().split('T')[0],
        user_id: this.user,
      }));
    if (emiPaymentDetails.length > 0) {
      this.loanService.submitEmiPayment(emiPaymentDetails).subscribe(
        (response) => {
          if (response.message === true) {
            this.paymentCompleted = true;
            paymentSuccessCount++;
          }
          console.log('EMI Payment processed successfully!');
          checkAndShowSuccessMessage();
        },
        (error) => {
          alert('EMI Payment failed. Please try again later.');
          console.error('Error processing EMI payment:', error);
          this.notificationService.showError('Error processing EMI payment');
        }
      );
    }
    if (schemePaymentDetails.length > 0) {
      this.loanService.otherPayment(schemePaymentDetails).subscribe(
        (response) => {
          if (response.message === 'Success') {
            this.paymentCompleted = true;
            paymentSuccessCount++;
          }
          console.log('Other Scheme Payment processed successfully!');
          checkAndShowSuccessMessage();
        },
        (error) => {
          alert('Other Scheme Payment failed. Please try again later.');
          console.error('Error processing Other Scheme payment:', error);
          this.notificationService.showError('Other Scheme Payment failed. Please try again later.');
        }
      );
    }
    const checkAndShowSuccessMessage = () => {
      if (paymentSuccessCount === totalPayments) {
        this.notificationService.showSuccess('Payment processed successfully!');
        this.showReceipt = true; 
        this.generateReceipt();
      }
    };

    if (emiPaymentDetails.length > 0) {
      this.loanService.submitEmiPayment(emiPaymentDetails).subscribe(
        (response) => {
          if (response.message === true) {
            this.paymentCompleted = true;
            paymentSuccessCount++;
          }
          checkAndShowSuccessMessage();
        },
        (error) => {
          alert('EMI Payment failed. Please try again later.');
          console.error('Error processing EMI payment:', error);
          this.notificationService.showError('Error processing EMI payment');
        }
      );
    }
  
    if (schemePaymentDetails.length > 0) {
      this.loanService.otherPayment(schemePaymentDetails).subscribe(
        (response) => {
          if (response.message === 'Success') {
            this.paymentCompleted = true;
            paymentSuccessCount++;
          }
          checkAndShowSuccessMessage();
        },
        (error) => {
          alert('Other Scheme Payment failed. Please try again later.');
          console.error('Error processing Other Scheme payment:', error);
          this.notificationService.showError('Other Scheme Payment failed. Please try again later.');
        }
      );
    }
  }


  generateReceipt() {
    const today = new Date().toISOString().split('T')[0];
    this.searchDate = today;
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

  payMore() {
    this.showReceipt = false;
    this.paymentCompleted = false;
    this.errorMessage = '';
    this.emiList = [];
    this.totalAmount = 0;
  }
  
}
