
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service'; // Import AuthService

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http: HttpClient, private authService: AuthService) { }

  getDashboardData(): Observable<any> {
    return this.http.get(`${environment.baseUrl}/user/dashboard`);
  }

  getCurrentUserId(): number | null {
    return this.authService.getUserId();
  }
}
