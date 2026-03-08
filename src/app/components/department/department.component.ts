import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service'; // Adjust the path based on your project structure

@Component({
  selector: 'app-department',
  templateUrl: './department.component.html',
  styleUrls: ['./department.component.css'],
})
export class DepartmentComponent implements OnInit {
  departments: any[] = [];
  showModal: boolean = false;
  action: string = '';
  department: any = {};
  showDeleteModal: boolean = false;
  selectedDepartmentId: number | null = null;

  constructor(private authService: AuthService) { }

  ngOnInit() {
    this.loadDepartments();
  }

  loadDepartments() {
    // Load the departments from the backend
    this.authService.getDepartments().subscribe((data: any) => {
      this.departments = data.data;
    });
  }

  openAddDepartmentModal() {
    this.action = 'Add';
    this.department = {};
    this.showModal = true;
  }

  openEditDepartmentModal(department: any) {
    this.action = 'Edit';
    this.department = { ...department };
    this.showModal = true;
  }

  saveDepartment() {
    if (this.action === 'Add') {
      this.authService.addDepartment(this.department).subscribe(() => {
        this.loadDepartments();
        this.closeModal();
      });
    } else if (this.action === 'Edit') {
      this.authService.updateDepartment(this.department).subscribe(() => {
        this.loadDepartments();
        this.closeModal();
      });
    }
  }

  closeModal() {
    this.showModal = false;
  }

  openDeleteModal(departmentId: number) {
    this.selectedDepartmentId = departmentId;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedDepartmentId = null;
  }

  confirmDelete() {
    if (this.selectedDepartmentId !== null) {
      this.authService.deleteDepartment(this.selectedDepartmentId).subscribe(() => {
        this.loadDepartments();
        this.closeDeleteModal();
      });
    }
  }

  stopEventPropagation(event: MouseEvent) {
    event.stopPropagation();
  }
}
