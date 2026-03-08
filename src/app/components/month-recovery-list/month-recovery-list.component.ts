import { Component, OnInit } from '@angular/core';
import { LoanService } from '../../services/loan.service';
import { AuthService } from 'src/app/services/auth.service';
import { FormBuilder, FormControl, FormGroup, Validators  } from '@angular/forms';

@Component({
  selector: 'app-month-recovery-list',
  templateUrl: './month-recovery-list.component.html',
  styleUrls: ['./month-recovery-list.component.css']
})
export class MonthRecoveryListComponent implements OnInit{
  monthlyRecoveryForm!: FormGroup;
  recoveryData: any[] = []; // Complete data from the backend
  displayedData: any[] = []; // Paginated data
  currentPage: number = 1;
  itemsPerPage: number = 20;
  totalPages: number = 0;
  totalRecords: number = 0;
  errorMessage: string = '';
  departmentControl = new FormControl(null);
  
  departments: any[] = [];

  constructor(private fb: FormBuilder, private loanService: LoanService, private authService: AuthService) {}

  ngOnInit(): void {

    this.monthlyRecoveryForm = this.fb.group({
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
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
    if (this.monthlyRecoveryForm.valid) {
      const formData = this.monthlyRecoveryForm.value;
      this.loanService.getMonthlyRecoveryData(formData).subscribe(
        (response: any) => {
          this.recoveryData = response.data; // Full data from the backend
          this.totalRecords = this.recoveryData.length; // Total records count
          this.totalPages = Math.ceil(this.totalRecords / this.itemsPerPage);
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

  // fetchRecoveryData(): void {
  //   if (!this.date || !this.departmentControl) {
  //     this.errorMessage = 'Please enter both date and department name.';
  //     return;
  //   }

  //   this.loanService.getDeptRecoveryData(this.date, this.deptName).subscribe(
  //     (response: any) => {
  //       this.recoveryData = response; // Full data from the backend
  //       this.totalRecords = this.recoveryData.length; // Total records count
  //       this.totalPages = Math.ceil(this.totalRecords / this.itemsPerPage);
  //       this.updatePagination();
  //       this.errorMessage = '';
  //     },
  //     (error) => {
  //       this.errorMessage = 'Error fetching recovery data. Please try again.';
  //       console.error(error);
  //     }
  //   );
  // }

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

  // getGrandTotal(field: string): number {
  //   return this.displayedData.reduce((sum, record) => sum + (record[field] || 0), 0);
  // }

  getRowTotal(record: any): number {
    return (
      (record.long_term_loan_total || 0) +
      (record.short_term_loan_total || 0) +
      (record.cd_total || 0) +
      (record.sd_total || 0) +
      (record.s1_total || 0) +
      (record.s2_total || 0)
    );
  }

  getGrandTotal(field: string): number {
    return this.recoveryData.reduce((sum, record) => sum + (record[field] || 0), 0);
  }

  printTable(): void {
    window.print();
  }

  saveAsPDF(): void {
    // const element = document.getElementById('recovery-table');
    // const opt = {
    //   margin: 1,
    //   filename: `dept-recovery-page-${this.currentPage}.pdf`,
    //   image: { type: 'jpeg', quality: 0.98 },
    //   html2canvas: { scale: 2 },
    //   jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    // };

    // import('html2pdf.js').then((html2pdf) => {
    //   html2pdf.default().from(element).set(opt).save();
    // });
  }

}
