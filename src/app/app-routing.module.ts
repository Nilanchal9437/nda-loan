import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { UserDashboardComponent } from './components/user-dashboard/user-dashboard.component';
import { authGuard } from './guards/auth.guard';
import { NewLoanComponent } from './components/new-loan/new-loan.component';
import { ViewLoadDetailsComponent } from './components/view-load-details/view-load-details.component';
import { LoanProcessComponent } from './components/loan-process/loan-process.component';
import { RepaymentsComponent } from './components/repayments/repayments.component';
import { MonthRecoveryListComponent } from './components/month-recovery-list/month-recovery-list.component';
import { DeptRecoveryListComponent } from './components/dept-recovery-list/dept-recovery-list.component';
import { EmiReceiptComponent } from './components/emi-receipt/emi-receipt.component';
import { PersonalInfoComponent } from './components/personal-info/personal-info.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { DepartmentComponent } from './components/department/department.component';
import { AdminListComponent } from './components/admin-list/admin-list.component';
import { LandingComponent } from './components/landing/landing.component';
import { OtherSchemesComponent } from './components/other-schemes/other-schemes.component';
import { ViewLoanDetailsComponent } from './components/view-loan-details/view-loan-details.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  {
    path: 'admin-dashboard',
    component: AdminDashboardComponent,
    canActivate: [authGuard],
    data: { expectedRoles: ['admin', 'super', 'user'] },
    children: [
      { path: '', component: LandingComponent },
      { path: 'new-loan', component: NewLoanComponent, data: { expectedRoles: ['admin', 'super'] }, },
      { path: 'view-loan-details', component: ViewLoanDetailsComponent },
      { path: 'loan-process', component: LoanProcessComponent, data: { expectedRoles: ['admin', 'super'] }, },
      { path: 'other-schemes', component: OtherSchemesComponent, data: { expectedRoles: ['admin', 'super'] }, },
      { path: 'repayments', component: RepaymentsComponent, data: { expectedRoles: ['admin', 'super'] }, },
      {
        path: 'month-recovery-list',
        component: MonthRecoveryListComponent,
        data: { expectedRoles: ['admin', 'super'] },
      },
      { path: 'dept-recovery-list', component: DeptRecoveryListComponent,
        data: { expectedRoles: ['admin', 'super'] },
       },
      { path: 'emi-receipt', component: EmiReceiptComponent },
      { path: 'personal-info', component: PersonalInfoComponent },
      {
        path: 'department',
        component: DepartmentComponent,
        canActivate: [authGuard],
        data: { expectedRoles: ['admin', 'super'] },
      },
      {
        path: 'admin-list', 
        component: AdminListComponent,
        canActivate: [authGuard],
        data: { expectedRoles: 'super' },
      },
      {
        path: 'user-list',
        component: AdminListComponent,
        canActivate: [authGuard],
        data: { expectedRoles: 'super' },
      },
    ],
  },
  {
    path: 'user-dashboard',
    component: UserDashboardComponent,
    canActivate: [authGuard],
    data: { expectedRoles: 'user' },
  },
  { path: '**', redirectTo: '/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
