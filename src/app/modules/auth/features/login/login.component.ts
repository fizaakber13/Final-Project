import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../common/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: false
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  showOtpInput = false;
  showInfoDialog = false;
  infoDialogTitle = '';
  infoDialogMessage = '';
  isSendingOtp: boolean = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      userId: ['', [Validators.required, Validators.email]],
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]]
    });
  }

  sendOtp(): void {
    const email = this.loginForm.get('userId')?.value;
    if (email) {
      this.isSendingOtp = true; // Disable button and show message
      this.authService.sendOtp(email).subscribe(
        () => {
          this.showOtpInput = true;
          this.isSendingOtp = false; // Enable button and hide message
        },
        (error) => {
          this.isSendingOtp = false; // Enable button and hide message
          if (error.status === 404) {
            this.infoDialogTitle = 'User Not Found';
            this.infoDialogMessage = 'This email is not registered. Please register first.';
            this.showInfoDialog = true;
          }
        }
      );
    }
  }

  async onSubmit(): Promise<void> {
    if (this.loginForm.valid) {
      const email = this.loginForm.get('userId')?.value;
      const otp = this.loginForm.get('otp')?.value;
      try {
        const response = await this.authService.verifyOtp(email, otp);
        if (response) {
          const userRole = this.authService.getUserRole();
          if (userRole === 'Admin') {
            this.router.navigate(['/admin/dashboard']);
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