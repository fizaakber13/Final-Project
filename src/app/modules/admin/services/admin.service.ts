import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

interface ApiResponse {
  message: string;
  result: any[]; // Generic result for different types of data
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  getUsers(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.apiUrl}/User`);
  }

  getRestaurants(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.apiUrl}/Restaurant`);
  }

  getOrders(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.apiUrl}/Order`);
  }
}
