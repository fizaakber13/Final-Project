import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { CartSummaryResponse, CartSummaryApiResponse } from '../../../../common/interfaces/responses/cart-summary-response';
import { Router } from '@angular/router';
import { UserService } from '../../../../common/services/user.service'; // Import UserService

@Component({
  selector: 'app-view-cart',
  templateUrl: './view-cart.component.html',
  styleUrls: ['./view-cart.component.css'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewCartComponent implements OnInit {
  cartSummaries: CartSummaryResponse[] = [];
  private userId: number | null = null; // Changed to null, will be set from UserService

  private apiUrl = environment.baseUrl;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private userService: UserService // Inject UserService
  ) { }

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId(); // Get user ID
    if (!this.userId) {
      console.error('User ID not found. Please log in.');
      // Optionally redirect to login page
      return;
    }
    this.loadCartSummary(this.userId);
  }

  loadCartSummary(userId: number): void {
    this.http.get<CartSummaryApiResponse>(`${this.apiUrl}/CartItem/summary/${userId}`).subscribe({
      next: (response) => {
        this.cartSummaries = response.result;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading cart summary:', err);
      }
    });
  }

  checkout(restaurantId: number): void {
    this.router.navigate(['/user/order-confirmation', restaurantId]);
  }
}