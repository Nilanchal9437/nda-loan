import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private role: string | null = null;
  httpClient: any;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  signUp(signUpData: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}admin/register`, signUpData);
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}login`, credentials);
  }

  getUserDetails(token: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    return this.http.get(`${this.apiUrl}user`, { headers });
  }

  getDepartments(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  
    // Pass headers as part of the options object (second argument)
    return this.http.get(`${this.apiUrl}deperments`, { headers });
  }

  addDepartment(department: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    return this.http.post(`${this.apiUrl}deperments`, department, {headers});
  }

  updateDepartment(department: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    return this.http.put(`${this.apiUrl}deperments/${department.id}`, department, {headers});
  }

  deleteDepartment(departmentId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    return this.http.delete(`${this.apiUrl}deperments/${departmentId}`, {headers});
  }

  getDepartmentById(departmentId: string): Observable<any>{
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    return this.http.get(`${this.apiUrl}deperments/${departmentId}`,{ headers })
  }

  // submitLoanApplication(data: any): Observable<any> {
  //   const token = localStorage.getItem('token');
  //   const headers = new HttpHeaders({
  //     'Content-Type': 'application/json',
  //     'Authorization': `Bearer ${token}`
  //   });
  //   return this.http.post(`${this.apiUrl}user/register`, data, { headers });
  // }

  submitLoanApplication(data: FormData): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post(`${this.apiUrl}user/register`, data, { headers });
  }

  searchUserByEmail(email: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    const params = new HttpParams().set('search', email);
    return this.http.get(`${this.apiUrl}users`, { params , headers});
  }
  
  updateUser(userId: number, userData: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.put<any>(`${this.apiUrl}users/${userId}`, userData, {headers});
  }

  // updateUser(userId: string, formData: FormData) {
  //   return this.http.post(`YOUR_API_URL/users/${userId}/update`, formData);
  // }

  sendOtp(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password/send-otp`, { email });
  }

  verifyOtp(otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password/verify-otp`, { otp });
  }

  resetPassword(password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password/reset-password`, { password });
  }

  // Fetch the list of admins
  getAdminList(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    return this.http.get(`${this.apiUrl}users/admin`, {headers});
  }

  // Update the status of an admin
  updateAdminStatus(adminId: number, newStatus: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    const updatePayload = { status: newStatus };
    return this.http.post(`${this.apiUrl}users/status/${adminId}`, updatePayload, {headers});
  }

  resetAdminPassword(adminId: number, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}admin-reset-password${adminId}`, { password: newPassword });
  }

  getUsersList(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    return this.http.get(`${this.apiUrl}users`, {headers});
  }


  resetUserPassword(adminId: number, newPassword: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    return this.http.post(`${this.apiUrl}user-reset-password/${adminId}`, { password: newPassword }, { headers });
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getUserRole(): string | null {
    return localStorage.getItem('role');
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.role = null;
    this.router.navigate(['/login']);
  }
}
