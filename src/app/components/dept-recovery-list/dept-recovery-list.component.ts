import { Component, OnInit } from '@angular/core';
import { LoanService } from '../../services/loan.service';
import { AuthService } from 'src/app/services/auth.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-dept-recovery-list',
  templateUrl: './dept-recovery-list.component.html',
  styleUrls: ['./dept-recovery-list.component.css']
})
export class DeptRecoveryListComponent implements OnInit {
  departmentRecoveryForm!: FormGroup;
  recoveryData: any[] = []; // Complete data from the backend
  displayedData: any[] = []; // Paginated data
  currentPage: number = 1;
  itemsPerPage: number = 20;
  totalPages: number = 0;
  totalRecords: number = 0;
  errorMessage: string = '';
  departmentControl = new FormControl(null);
  departments: any[] = [];

  grandTotals: any = {
    longTermLoan: 0,
    shortTermLoan: 0,
    cd: 0,
    sd: 0,
    s1: 0,
    s2: 0,
    total: 0
  };

  constructor(private fb: FormBuilder, private loanService: LoanService, private authService: AuthService) {}

  ngOnInit(): void {
    this.departmentRecoveryForm = this.fb.group({
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      deperment_id: ['', Validators.required],
    });

    this.getDepartments();

    // Subscribe to the department control changes
    this.departmentControl.valueChanges.subscribe((selectedId) => {
      console.log('Selected Department ID:', selectedId);
    });
  }

  getDepartments(): void {
    this.authService.getDepartments().subscribe(
      (response) => {
        this.departments = response.data;
      },
      (error) => {
        console.error('Error fetching departments', error);
      }
    );
  }

  onSubmit() {
    if (this.departmentRecoveryForm.valid) {
      const formData = this.departmentRecoveryForm.value;
      this.loanService.getDeptRecoveryData(formData).subscribe(
        (response: any) => {
          this.recoveryData = response.data.users; // Full data from the backend
          this.totalRecords = this.recoveryData.length; // Total records count
          this.totalPages = Math.ceil(this.totalRecords / this.itemsPerPage);
          this.calculateTotals(); // Calculate totals when data is fetched
          this.updatePagination();
          this.errorMessage = '';
        },
        (error) => {
          this.errorMessage = 'Error fetching recovery data. Please try again.';
          console.error(error);
        }
      );
    }
  }

  calculateTotals() {
    // Reset grand totals
    this.grandTotals = {
      longTermLoan: 0,
      shortTermLoan: 0,
      cd: 0,
      sd: 0,
      s1: 0,
      s2: 0,
      total: 0
    };

    this.recoveryData = this.recoveryData.map((record) => {
      const total =
        (record.long_term_loan_total || 0) +
        (record.short_term_loan_total || 0) +
        (record.cd_total || 0) +
        (record.sd_total || 0) +
        (record.s1_total || 0) +
        (record.s2_total || 0);

      // Add to grand totals
      this.grandTotals.longTermLoan += record.long_term_loan_total || 0;
      this.grandTotals.shortTermLoan += record.short_term_loan_total || 0;
      this.grandTotals.cd += record.cd_total || 0;
      this.grandTotals.sd += record.sd_total || 0;
      this.grandTotals.s1 += record.s1_total || 0;
      this.grandTotals.s2 += record.s2_total || 0;
      this.grandTotals.total += total;

      return { ...record, total };
    });
  }

  updatePagination(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.displayedData = this.recoveryData.slice(startIndex, endIndex);
  }

  changePage(page: number): void {
    if (page > 0 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  printTable(): void {
    window.print();
  }

  saveAsPDF(): void {
    // Implementation for saving as PDF (can use html2pdf.js)
  }
}
