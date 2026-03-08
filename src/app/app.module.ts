import { NgModule } from '@angular/core';
import { DatePipe } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule } from '@angular/material/snack-bar';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { NewLoanComponent } from './components/new-loan/new-loan.component';
import { ViewLoadDetailsComponent } from './components/view-load-details/view-load-details.component';
import { LoanProcessComponent } from './components/loan-process/loan-process.component';
import { RepaymentsComponent } from './components/repayments/repayments.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { PersonalInfoComponent } from './components/personal-info/personal-info.component';
import { EmiReceiptComponent } from './components/emi-receipt/emi-receipt.component';
import { DeptRecoveryListComponent } from './components/dept-recovery-list/dept-recovery-list.component';
import { MonthRecoveryListComponent } from './components/month-recovery-list/month-recovery-list.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { DepartmentComponent } from './components/department/department.component';
import { ConfirmationModalComponent } from './components/confirmation-modal/confirmation-modal.component';
import { AdminListComponent } from './components/admin-list/admin-list.component';
import { LandingComponent } from './components/landing/landing.component';
import { OtherSchemesComponent } from './components/other-schemes/other-schemes.component';
import { ViewLoanDetailsComponent } from './components/view-loan-details/view-loan-details.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    AdminDashboardComponent,
    UserDashboardComponent,
    NewLoanComponent,
    ViewLoadDetailsComponent,
    LoanProcessComponent,
    RepaymentsComponent,
    PersonalInfoComponent,
    EmiReceiptComponent,
    DeptRecoveryListComponent,
    MonthRecoveryListComponent,
    ForgotPasswordComponent,
    DepartmentComponent,
    ConfirmationModalComponent,
    AdminListComponent,
    LandingComponent,
    OtherSchemesComponent,
    ViewLoanDetailsComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    MatTableModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatPaginatorModule,
    MatIconModule,
    MatSortModule,
    MatSnackBarModule
  ],
  providers: [DatePipe],
  bootstrap: [AppComponent],
})
export class AppModule {}
