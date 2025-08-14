import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../../common/services/auth.service';
import { Router } from '@angular/router';
import { RegisterRequest } from '../../../../common/interfaces/auth/register-request';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  standalone: false
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  showOtpInput = false;
  showInfoDialog = false;
  infoDialogTitle = '';
  infoDialogMessage = '';
  isSendingOtp: boolean = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      userId: ['', [Validators.required, Validators.email]],
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]]
    });
  }

  sendOtp(): void {
    const email = this.registerForm.get('userId')?.value;
    const name = this.registerForm.get('name')?.value;
    if (email && name) {
      this.isSendingOtp = true; // Disable button and show message
      const registerRequest: RegisterRequest = { email, name };
      this.authService.registerSendOtp(registerRequest).pipe(
        catchError(error => {
          this.isSendingOtp = false; // Enable button and hide message
          if (error.status === 409) {
            this.infoDialogTitle = 'User Already Exists';
            this.infoDialogMessage = 'This email is already registered. Please login.';
            this.showInfoDialog = true;
          }
          // Return an empty observable to complete the stream without re-throwing the error
          return of(null);
        })
      ).subscribe(
        (response) => {
          this.isSendingOtp = false; // Enable button and hide message
          // Only proceed if response is not null (i.e., no error occurred or it was handled)
          if (response !== null) {
            this.showOtpInput = true;
          }
        }
      );
    }
  }

  async onSubmit(): Promise<void> {
    if (this.registerForm.valid) {
      const email = this.registerForm.get('userId')?.value;
      const otp = this.registerForm.get('otp')?.value;
      const name = this.registerForm.get('name')?.value;
      try {
        const response = await this.authService.verifyOtp(email, otp, name);
        if (response) {
          const userRole = this.authService.getUserRole();
          if (userRole === 'admin') {
            this.router.navigate(['/admin/dashboard']);
          } else if (userRole === 'restaurant') {
            this.router.navigate(['/restaurant/dashboard']);
          } else {
            this.router.navigate(['/user/dashboard']);
          }
        }
      } catch (error: any) {
        console.error('OTP verification error:', error);
        this.infoDialogTitle = 'OTP Verification Failed';
        if (error.error && error.error.message) {
          this.infoDialogMessage = error.error.message;
        } else if (error.status === 400) {
          this.infoDialogMessage = 'Incorrect or expired OTP.';
        } else {
          this.infoDialogMessage = 'An unexpected error occurred during OTP verification.';
        }
        this.showInfoDialog = true;
      }
    }
  }

  onCloseDialog(): void {
    this.showInfoDialog = false;
  }
}