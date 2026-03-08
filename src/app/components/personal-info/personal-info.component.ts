import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-personal-info',
  templateUrl: './personal-info.component.html',
  styleUrls: ['./personal-info.component.css']
})
export class PersonalInfoComponent implements OnInit {
  searchQuery = '';
  editForm: FormGroup;
  departments: any[] = [];
  departmentControl = new FormControl(null);
  selectedDepartmentName: string = '';
  userData: any = null;
  userNotFound = false;
  userFound = false;
  isEditModalOpen = false;
  selectedFile: File | null = null;
selectedImage: string | null = null; // To show image preview
  

  constructor(private fb: FormBuilder, private authService: AuthService) {

    this.editForm = this.fb.group({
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
      gen_no: [''],
      voucher_no: [''],
      deperment_id: ['', Validators.required],
      designation: [''],
      spouse_details: [''],
      nominee_details: [''],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {

    this.getDepartments();

    // Subscribe to the department control changes
    this.departmentControl.valueChanges.subscribe((selectedId) => {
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

  searchUser() {
    this.authService.searchUserByEmail(this.searchQuery).subscribe(
      (response) => {
        if (response && response.data && response.data.length > 0) {
          this.userData = response.data[0];
          const departmentId = this.userData.details.deperment_id;

          if (departmentId) {
            // Call another service to fetch the department name
            this.authService.getDepartmentById(departmentId).subscribe(
              (departmentResponse) => {
                this.userData.details.department_name = departmentResponse?.data?.name || 'Unknown';
                this.userNotFound = false;
                this.userFound = true;
              },
              (error) => {
                console.error('Error fetching department name:', error);
                this.userNotFound = false;
                this.userFound = true; // User found, but department not fetched
              }
            );
          } else {
            console.warn('No department_id found');
            this.userNotFound = false;
            this.userFound = true;
          }
        } else {
          this.userNotFound = true;
          this.userFound = false;
        }
      },
      (error) => {
        console.error('Error fetching user:', error);
        this.userNotFound = true;
        this.userFound = false;
      }
    );
  }


  // Open edit modal with pre-filled data
  openEditModal() {
    this.isEditModalOpen = true;

    // Prepopulate form with user data
    this.editForm.patchValue({
      name: this.userData.name,
      dob: this.userData.details.dob,
      date_of_apporment: this.userData.details.date_of_apporment,
      date_of_retairment: this.userData.details.date_of_retairment,
      aadhaar_no: this.userData.details.aadhaar_no,
      pan_no: this.userData.details.pan_no,
      photo: this.userData.details.photo,
      address: this.userData.details.address,
      temp_address: this.userData.details.temp_address,
      token_number: this.userData.details.token_number,
      gen_no: this.userData.details.gen_no,
      voucher_no: this.userData.details.voucher_no,
      deperment_id: this.userData.details.deperment_id,
      designation: this.userData.details.designation,
      spouse_details: this.userData.details.spouse_details,
      nominee_details: this.userData.details.nominee_details,
      phone: this.userData.details.phone,
      email: this.userData.email
    });
  }

  // Close edit modal
  closeEditModal() {
    this.isEditModalOpen = false;
  }

  // Update user data
  // updateUser() {
  //   if (this.editForm.valid) {
  //     const updatedData = this.editForm.value;

  //     // Prepare data for API
  //     const updatePayload = {
  //       name: updatedData.name,
  //       email: updatedData.email,
  //       phone: updatedData.phone,
  //       deperment_id: updatedData.deperment_id,
  //       dob: updatedData.dob,
  //       date_of_apporment: updatedData.date_of_apporment,
  //       date_of_retairment: updatedData.date_of_retairment,
  //       aadhaar_no: updatedData.aadhaar_no,
  //       pan_no: updatedData.pan_no,
  //       photo: updatedData.photo,
  //       address: updatedData.address,
  //       temp_address: updatedData.temp_address,
  //       token_number: updatedData.token_number,
  //       gen_no: updatedData.gen_no,
  //       voucher_no: updatedData.voucher_no,
  //       designation: updatedData.designation,
  //       spouse_details: updatedData.spouse_details,
  //       nominee_details: updatedData.nominee_details,
  //     };

  //     // Call update API
  //     this.authService.updateUser(this.userData.id, updatePayload).subscribe(
  //       (response) => {
  //         // Update local data after successful API response
  //         this.userData = {
  //           ...this.userData,
  //           ...updatePayload,
  //           details: {
  //             ...this.userData.details,
  //             ...updatePayload,
  //           },
  //         };

  //         this.closeEditModal();
  //       },
  //       (error) => {
  //         console.error('Error updating user:', error);
  //       }
  //     );
  //   }
  // }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
  
      // Show preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImage = e.target.result; // Show preview in UI
      };
      reader.readAsDataURL(file);
    }
  }
  
  updateUser() {
    if (this.editForm.valid) {
      const updatedData = this.editForm.value;
      const formData = new FormData();
  
      // Append all form fields
      formData.append('name', updatedData.name);
      formData.append('email', updatedData.email);
      formData.append('phone', updatedData.phone);
      formData.append('deperment_id', updatedData.deperment_id);
      formData.append('dob', updatedData.dob);
      formData.append('date_of_apporment', updatedData.date_of_apporment);
      formData.append('date_of_retairment', updatedData.date_of_retairment);
      formData.append('aadhaar_no', updatedData.aadhaar_no);
      formData.append('pan_no', updatedData.pan_no);
      formData.append('address', updatedData.address);
      formData.append('temp_address', updatedData.temp_address);
      formData.append('token_number', updatedData.token_number);
      formData.append('gen_no', updatedData.gen_no);
      formData.append('voucher_no', updatedData.voucher_no);
      formData.append('designation', updatedData.designation);
      formData.append('spouse_details', updatedData.spouse_details);
      formData.append('nominee_details', updatedData.nominee_details);
  
      // Append the file only if a new one is selected
      if (this.selectedFile) {
        formData.append('photo', this.selectedFile);
      }
  
      // Call API to update user
      this.authService.updateUser(this.userData.id, formData).subscribe(
        (response) => {
          console.log('User updated successfully:', response);
          this.closeEditModal();
        },
        (error) => {
          console.error('Error updating user:', error);
        }
      );
    }
  }

}
