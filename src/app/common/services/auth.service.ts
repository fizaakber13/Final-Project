import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { lastValueFrom, Observable, throwError } from 'rxjs';
import { RegisterRequest } from '../interfaces/auth/register-request';
import { TokenResponse } from '../interfaces/auth/token-response';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient) { }

  sendOtp(email: string): Observable<any> {
    return this.http.post(`${environment.baseUrl}/auth/send-otp`, { email });
  }

  registerSendOtp(registerRequest: RegisterRequest): Observable<any> {
    return this.http.post(`${environment.baseUrl}/auth/register`, registerRequest);
  }

  async verifyOtp(email: string, otp: string, name?: string): Promise<TokenResponse> {
    const response: any = await lastValueFrom(this.http.post<any>(`${environment.baseUrl}/auth/verify-otp`, { email, otp, name }));
    this.setTokens(response.result);
    return response.result;
  }

  setTokens(tokens: TokenResponse): void {
    sessionStorage.setItem('accessToken', tokens.accessToken);
    sessionStorage.setItem('refreshToken', tokens.refreshToken);
  }

  getAccessToken(): string | null {
    return sessionStorage.getItem('accessToken');
  }

  getRefreshToken(): string | null {
    return sessionStorage.getItem('refreshToken');
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  logout(): void {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
  }

  async refreshToken(): Promise<TokenResponse> {
    const refreshToken = this.getRefreshToken();
    const accessToken = this.getAccessToken();
    if (!refreshToken || !accessToken) {
      throw new Error('No refresh token available');
    }
    const response: any = await lastValueFrom(this.http.post<any>(`${environment.baseUrl}/auth/refresh`, { accessToken, refreshToken }));
    this.setTokens(response.result);
    return response.result;
  }

  getUserRole(): string | null {
    const token = this.getAccessToken();
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        const decodedToken = JSON.parse(jsonPayload);
        return decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  getUserId(): number | null {
    const token = this.getAccessToken();
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        const decodedToken = JSON.parse(jsonPayload);
        return parseInt(decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']);
      } catch (e) {
        return null;
      }
    }
    return null;
  }
}
