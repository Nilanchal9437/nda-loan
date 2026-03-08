import { Component, OnInit } from '@angular/core';
import { LoanService } from '../../services/loan.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

@Component({
  selector: 'app-view-load-details',
  templateUrl: './view-load-details.component.html',
  styleUrls: ['./view-load-details.component.css'],
})
export class ViewLoadDetailsComponent implements OnInit {
  viewloansTable = false;
  viewallLoansTable = false;

  userId: string = '';
  loans: any[] = [];
  allLoans: any[] = [];
  displayedLoans: any[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 0;
  errorMessage: string = '';
  userRole: string = ''

  constructor(private loanService: LoanService) { }

  ngOnInit(): void { 
    this.userRole = localStorage.getItem('role')!;
    if(this.userRole === 'user'){
      this.loanService.getUserAllLoanDetails().subscribe(
        (response) =>{
          this.viewloansTable = true;
          console.log('response',  response)
          this.loans = response.user.loans;
          console.log(response.user.loans)
          this.updatePagination()
        }
      )
    } 
    this.updatePreviousMonthBalance();
  }

  searchLoans(): void {
    console.log('user role---', this.userRole)
    this.loanService.getLoansByUserId(this.userId).subscribe(
      (response) => {
        if (this.userId) {
          this.viewloansTable = true;
          this.viewallLoansTable = false;
          this.loans = response.data[0]?.loans || [];
          this.updatePagination();  // Update pagination after fetching loans
        } else {
          this.viewallLoansTable = true;
          this.viewloansTable = false;
          this.allLoans = response.data;
        }
      },
      (error) => {
        this.errorMessage = 'Error fetching loan details. Please try again.';
        console.error(error);
      }
    );
  }

  updatePagination(): void {
    // Ensure totalPages are calculated correctly
    this.totalPages = Math.ceil(this.loans.length / this.itemsPerPage);
    // Display loans based on the current page
    this.displayedLoans = this.loans.slice(
      (this.currentPage - 1) * this.itemsPerPage,
      this.currentPage * this.itemsPerPage
    );
  }

  changePage(page: number): void {
    if (page > 0 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();  // Update loans displayed on page change
    }
  }

  printTable(): void {
    const tableElement = document.getElementById('loan-table');
    if (tableElement) {
      const printWindow = window.open('', '', 'width=800,height=600');
      printWindow?.document.write(`
        <html>
          <head>
            <title>Print Table</title>
            <style>
              @media print {
                @page {
                  size: A4;
                  margin: 10mm;
                }
  
                body {
                  margin: 0;
                  padding: 0;
                }
  
                #loan-table {
                  width: 100%;
                  border-collapse: collapse;
                  font-size: 10pt;
                  page-break-before: always;
                  page-break-after: always;
                }
  
                th, td {
                  border: 1px solid #000;
                  padding: 6px;
                  text-align: left;
                  word-wrap: break-word;
                }
  
                th {
                  background-color: #f2f2f2;
                }
  
                tr {
                  page-break-inside: avoid;
                }
  
                thead {
                  display: table-header-group;
                }
  
                body * {
                  visibility: hidden;
                }
  
                #loan-table {
                  visibility: visible;
                  position: absolute;
                  top: 0;
                  left: 0;
                }
              }
            </style>
          </head>
          <body>${tableElement.outerHTML}</body>
        </html>
      `);
      printWindow?.document.close();
      printWindow?.print();
    }
  }

  downloadBillingHistoryPDF(): void {
    const doc = new jsPDF('p', 'mm', 'a4'); // 'mm' for millimeters, 'a4' size
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 7;
    const usableWidth = pageWidth - margin * 2;

    // Title
    doc.setFontSize(10);
    doc.text('Loan Details', margin, 7);

    // Define column headers with explicit typing
    const columns: { header: string; dataKey: keyof typeof rows[0] }[] = [
      { header: 'Loan ID', dataKey: 'id' },
      { header: 'Loan Type', dataKey: 'loan_type' },
      { header: 'Approved Amount', dataKey: 'approve_amount' },
      { header: 'Interest Rate (%)', dataKey: 'interest_rate' },
      { header: 'Loan Term (Months)', dataKey: 'loan_term_months' },
      { header: 'Processing Fees', dataKey: 'processing_fees' },
      { header: 'Other Fees', dataKey: 'other_fees' },
      { header: 'EMI/Month', dataKey: 'emi_amount' },
      { header: 'Paid EMI', dataKey: 'paid_amount_count' },
      { header: 'Due EMI', dataKey: 'due_amount_count' },
      { header: 'Paid Amount', dataKey: 'paid_amount' },
      { header: 'Due Amount', dataKey: 'due_amount' },
      { header: 'Status', dataKey: 'loan_status' },
      { header: 'Approved By', dataKey: 'admin_name' },
    ];

    const rows = this.loans.map((loan) => ({
      id: loan.id,
      loan_type: loan.loan_type,
      approve_amount: loan.approve_amount,
      interest_rate: loan.interest_rate,
      loan_term_months: loan.loan_term_months,
      processing_fees: loan.processing_fees,
      other_fees: loan.other_fees,
      emi_amount: loan.emi_amount,
      paid_amount_count: loan.paid_amount_count,
      due_amount_count: loan.due_amount_count,
      paid_amount: loan.paid_amount,
      due_amount: loan.due_amount,
      loan_status: loan.loan_status,
      admin_name: loan.admin_name,
    }));

    // Add table with the correct column data
    doc.autoTable({
      head: [columns.map((col) => col.header)],
      body: rows.map((row) => columns.map((col) => row[col.dataKey])),
      startY: 20,
      margin: { left: margin, right: margin },
      tableWidth: usableWidth,
      theme: 'grid',
      styles: {
        fontSize: 5.5,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: 50,
      },
    });

    // Save the PDF
    doc.save('LoanDetails.pdf');
  }


  // ---------------------------------

data = [
  {
    monthYear: 'Apr - 2024',
    voucherNo: '001',
    date: '2024-04-01',
    commDeposit: { td: 600, total: 79800 },
    share: { sc: 8000, total: 8000 },
    longTermLoan: { newLoan: 0, installRecover: 6000, interestRecover: 2231, balanceDue: 232000 },
    shortTermLoan: { newLoan: 0, installRecover: 0, interestRecover: 0, balanceDue: 0 },
    suretyI: { install: 0, total: 0 },
    suretyII: { install: 0, total: 0 },
  },
  {
    monthYear: 'Apr - 2024',
    voucherNo: '001',
    date: '2024-04-01',
    commDeposit: { td: 600, total: 79800 },
    share: { sc: 8000, total: 8000 },
    longTermLoan: { newLoan: 0, installRecover: 6000, interestRecover: 2231, balanceDue: 232000 },
    shortTermLoan: { newLoan: 0, installRecover: 0, interestRecover: 0, balanceDue: 0 },
    suretyI: { install: 0, total: 0 },
    suretyII: { install: 0, total: 0 },
  },
];

previousMonthBalance: any = {
  commDeposit: 79200,
  share: 8000,
  longTermLoan: 238000,
  shortTermLoan: 0,
  suretyI: 0,
  suretyII: 0,
};

getCellClass(value: number): string {
  if (value > 1000) {
    return 'high-value';
  } else if (value > 500) {
    return 'medium-value';
  } else if (value > 0) {
    return 'low-value';
  } else {
    return 'zero-value';
  }
}

calculateTotalRecovery(row: any): number {
  const totalRecovery =
    row.commDeposit.td +
    row.share.sc +
    row.longTermLoan.installRecover +
    row.shortTermLoan.installRecover;
  return totalRecovery;
}

updatePreviousMonthBalance(): void {
  this.data.forEach((row, index) => {
    if (index > 0) {
      const previousRow = this.data[index - 1];
      row.commDeposit.total += previousRow.commDeposit.total;
      row.share.total += previousRow.share.total;
      row.longTermLoan.balanceDue += previousRow.longTermLoan.balanceDue;
      row.shortTermLoan.balanceDue += previousRow.shortTermLoan.balanceDue;
    }
  });
}
}
