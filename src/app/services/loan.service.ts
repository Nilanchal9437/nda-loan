import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class LoanService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  loanRequest(data:any):Observable<any>{
    const token = localStorage.getItem('token');
    const headers  = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    })
    return this.http.post(`${this.apiUrl}loans`, data, {headers})
  }

  getLoansByUserId(searchQuery: string | null): Observable<any> {
    const baseUrl = `${this.apiUrl}loans`;
    let url = baseUrl;
  
    // Append the searchQuery as a query parameter if it's provided
    if (searchQuery) {
      url = `${baseUrl}?search=${encodeURIComponent(searchQuery)}`;
    }
  
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  
    // Make the GET request (assuming it's a GET request instead of POST based on URL construction)
    return this.http.get<any>(url, { headers });
  }
  

  saveRepaymentSchedule(schedule: any[]): Observable<any> {
    console.log('-------', schedule)
    const token = localStorage.getItem('token');
    const headers  = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    })
    return this.http.post(`${this.apiUrl}repayments`, { schedule }, {headers});
  }

  getEmiDetails(email: string, emiDate: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
    });
  
    const formData = new FormData();
    formData.append('email', email);
    formData.append('emi_date', emiDate);
  
    // Debugging FormData
    formData.forEach((value, key) => {
      console.log(`${key}: ${value}`);
    });
  
    return this.http.post(`${this.apiUrl}emi-search`, formData, { headers });
  }
  
  // Function to get EMI paid details by sending date and email
  getEmiPaidDetails(paidDate: string, email: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
    });
    const formData = new FormData();
    formData.append('paid_date', paidDate);
    formData.append('user_email', email);

    return this.http.post(`${this.apiUrl}emi-check`, formData, { headers });
  }


  getDeptRecoveryData(data:any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
    });
    return this.http.post<any>(`${this.apiUrl}repayment-by-deperment-name`, data, {headers});
  }

  getMonthlyRecoveryData(data:any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
    });
  
    return this.http.post<any>(`${this.apiUrl}repayment-by-deperment`, data, {headers});
  }
  
  checkout(paymentPayload: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/repayments/checkout`,
      paymentPayload
    );
  }

  getUserAllLoanDetails(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
    });
    return this.http.get(`${this.apiUrl}user/details`,{ headers });
  }

  submitSchemesData(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  submitEmiPayment(emiPaymentDetails: any[]): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
    });
    return this.http.post<any>(`${this.apiUrl}repayment-emi`, emiPaymentDetails, {headers});
  } 
  
  otherPayment(schemes: any[]): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
    });
    const payload = { schemes };
    return this.http.post<any>(`${this.apiUrl}otherpayment`, payload, {headers});
  }
}
