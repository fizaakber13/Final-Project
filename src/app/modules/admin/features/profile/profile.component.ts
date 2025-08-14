import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { UserResponse } from '../../../../common/interfaces/responses/user-response';
import { ApiResponse } from '../../../../common/interfaces/responses/api-response';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  standalone: false
})
export class ProfileComponent implements OnInit {
  currentUser: UserResponse | null = null;

  showInfoDialog: boolean = false;
  infoDialogTitle: string = '';
  infoDialogMessage: string = '';

  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    // In a real application, the userId would come from an authentication service
    // For demonstration, we'll use a hardcoded ID (e.g., 1) or fetch the current user's ID
    const userId = 1; // Placeholder: Replace with actual logged-in user ID
    this.loadUserProfile(userId);
  }

  loadUserProfile(userId: number): void {
    this.http.get<ApiResponse<UserResponse>>(`${this.apiUrl}/User/${userId}`).subscribe({
      next: (response) => {
        // Assuming the API returns a single user object directly or within a 'result' property
        if (response.result && !Array.isArray(response.result)) {
          this.currentUser = response.result;
        } else if (!response.result && !Array.isArray(response)) {
          this.currentUser = response as unknown as UserResponse; // If API returns user directly without 'result' wrapper
        } else {
          console.error('Unexpected API response format for user profile:', response);
          this.openInfoDialog('Error', 'Failed to load user profile due to unexpected data format.');
        }
      },
      error: (err) => {
        console.error('Error loading user profile:', err);
        this.openInfoDialog('Error', 'Failed to load user profile.');
      }
    });
  }

  updateProfile(): void {
    if (this.currentUser) {
      this.http.put(`${this.apiUrl}/User/${this.currentUser.id}`, this.currentUser).subscribe({
        next: () => {
          this.openInfoDialog('Success', 'Profile updated successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error updating profile:', err);
          let errorMessage = 'An unexpected error occurred.';
          if (err.status === 409 && err.error && err.error.responseException && err.error.responseException.exceptionMessage && err.error.responseException.exceptionMessage.includes('Email already exists')) {
            errorMessage = 'Email already exists for another user.'; // Specific error for user email
          } else if (err.error && err.error.responseException && err.error.responseException.exceptionMessage) {
            errorMessage = err.error.responseException.exceptionMessage;
          } else if (err.error && err.error.message) {
            errorMessage = err.error.message;
          } else if (err.message) {
            errorMessage = err.message;
          }
          this.openInfoDialog('Error', errorMessage);
        }
      });
    }
  }

  openInfoDialog(title: string, message: string): void {
    this.infoDialogTitle = title;
    this.infoDialogMessage = message;
    this.showInfoDialog = true;
  }

  closeInfoDialog(): void {
    this.showInfoDialog = false;
  }
}