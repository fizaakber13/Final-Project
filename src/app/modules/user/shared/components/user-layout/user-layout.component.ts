import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../../common/services/auth.service'; // Correct path to AuthService
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-layout',
  templateUrl: './user-layout.component.html',
  styleUrls: ['./user-layout.component.css'],
  standalone: false // Assuming it will be part of a module
})
export class UserLayoutComponent implements OnInit {

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}