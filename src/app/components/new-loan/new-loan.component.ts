// new-loan.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-new-loan',
  templateUrl: './new-loan.component.html',
  styleUrls: ['./new-loan.component.css'],
})
export class NewLoanComponent implements OnInit {
  newLoanRegisterForm!: FormGroup;
  userData: any = null;
  showPopup = false;
  departments: any[] = [];
  departmentControl = new FormControl(null);
  isLoading = false;
  photoError: string | null = null;
  selectedFile: File | null = null;


  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    this.newLoanRegisterForm = this.fb.group({
      name: ['', Validators.required],
      dob: ['', Validators.required],
      date_of_apporment: [''],
      date_of_retairment: [''],
      aadhaar_no: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]],
      pan_no: ['', Validators.required],
      photo: [null],
      address: [''],
      temp_address: [''],
      token_number: [''],
      voucher_no: [''],
      gen_no: [''],
      deperment_id: ['', Validators.required],
      designation: [''],
      spouse_details: [''],
      nominee_details: [''],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,}$')
        ]
      ]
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

  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  onSubmit() {
    if (this.newLoanRegisterForm.invalid) {
      this.newLoanRegisterForm.markAllAsTouched();
      return;
    }
    const formData = new FormData();
    Object.keys(this.newLoanRegisterForm.controls).forEach(key => {
      const value = this.newLoanRegisterForm.get(key)?.value;
      formData.append(key, value);
    });
    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }
    this.isLoading = true;
    this.authService.submitLoanApplication(formData).subscribe(
      (response) => {
        this.isLoading = false;
        this.userData = response.data;
        this.showPopup = true;
        this.newLoanRegisterForm.reset();
        this.selectedFile = null;
      },
      (error) => {
        this.isLoading = false;
        this.photoError = null;
        if (error.error?.errors) {
          const errors = error.error.errors;
          if (errors.photo) {
            this.photoError = errors.photo[0];
          }
        }
        console.error('Submission error:', error);
      }
    );
  }

  // Function to navigate to the loan-process route
  navigateToLoanProcess() {
    this.closePopup();
    this.router.navigate(['/admin-dashboard/loan-process'], {
      queryParams: { email: this.userData.email }
    });
  }

  // Function to open the popup
  openPopup() {
    this.showPopup = true;
  }

  // Function to close the popup
  closePopup() {
    this.showPopup = false;
  }

  get password() {
    return this.newLoanRegisterForm.get('password');
  }

  onCancel() {
    this.newLoanRegisterForm.reset();
  }
}
