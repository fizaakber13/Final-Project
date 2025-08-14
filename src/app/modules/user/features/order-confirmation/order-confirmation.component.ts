import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { CartSummaryResponse, CartSummaryItemResponse } from '../../../../common/interfaces/responses/cart-summary-response';
import { UserService } from '../../../../common/services/user.service';
import { FormGroup, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../../../common/components/button/button.component';
import { AddressResponse } from '../../../../common/interfaces/responses/address-response';
import { CouponResponse } from '../../../../common/interfaces/responses/coupon-response';

@Component({
  selector: 'app-order-confirmation',
  templateUrl: './order-confirmation.component.html',
  styleUrls: ['./order-confirmation.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderConfirmationComponent implements OnInit {
  restaurantId: number | null = null;
  userId: number | null = null;
  cartSummary: CartSummaryResponse | null = null;
  addresses: AddressResponse[] = [];
  availableCoupons: CouponResponse[] = [];
  selectedAddressId: number | null = null;
  selectedPaymentMethod: 'cod' | 'online' = 'cod';
  couponCode: string = '';
  appliedCoupon: CouponResponse | null = null;
  totalAfterCoupon: number | null = null;

  private apiUrl = environment.baseUrl;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder
  ) { }

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId();
    if (!this.userId) {
      console.error('User ID not found. Please log in.');
      // Redirect to login
      this.router.navigate(['/auth/login']);
      return;
    }

    this.route.paramMap.subscribe(params => {
      const id = params.get('restaurantId');
      if (id) {
        this.restaurantId = +id;
        if (this.userId && this.restaurantId) {
          this.loadCartSummaryForRestaurant(this.userId, this.restaurantId);
          this.loadUserAddresses(this.userId);
          this.loadAvailableCoupons(this.restaurantId);
        }
      } else {
        console.error('Restaurant ID not provided in route.');
        this.router.navigate(['/user/view-cart']); // Go back to cart if no restaurant ID
      }
    });
  }

  loadCartSummaryForRestaurant(userId: number, restaurantId: number): void {
    // This endpoint might not exist yet, will need to create a specific one or filter on frontend
    this.http.get<any>(`${this.apiUrl}/CartItem/summary/${userId}`).subscribe({
      next: (response) => {
        const allCartSummaries: CartSummaryResponse[] = response.result || response;
        this.cartSummary = allCartSummaries.find(cs => cs.restaurantId === restaurantId) || null;
        this.totalAfterCoupon = this.cartSummary?.totalPrice || null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading cart summary for restaurant:', err);
      }
    });
  }

  loadUserAddresses(userId: number): void {
    this.http.get<any>(`${this.apiUrl}/User/${userId}/addresses`).subscribe({
      next: (response) => {
        this.addresses = response.result || response;
        const defaultAddress = this.addresses.find(addr => addr.isDefault);
        if (defaultAddress) {
          this.selectedAddressId = defaultAddress.id;
        } else if (this.addresses.length > 0) {
          this.selectedAddressId = this.addresses[0].id; // Select first if no default
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading user addresses:', err);
      }
    });
  }

  loadAvailableCoupons(restaurantId: number): void {
    // Need backend endpoint for this: GET /api/Coupon/restaurant/{restaurantId}
    this.http.get<any>(`${this.apiUrl}/Coupon/restaurant/${restaurantId}`).subscribe({
      next: (response) => {
        this.availableCoupons = response.result || response;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading available coupons:', err);
      }
    });
  }

  applyCoupon(): void {
    if (!this.couponCode || !this.cartSummary || !this.userId || !this.restaurantId) return;

    // Need backend endpoint for this: GET /api/CartItem/user/{userId}/restaurant/{restaurantId}/total-with-coupon?couponCode={couponCode}
    this.http.get<any>(`${this.apiUrl}/CartItem/user/${this.userId}/restaurant/${this.restaurantId}/total-with-coupon?couponCode=${this.couponCode}`).subscribe({
      next: (response) => {
        if (response.isApplied) {
          this.appliedCoupon = {
            id: 0, // Placeholder, actual ID might come from backend
            code: this.couponCode,
            discountAmount: response.discountAmount,
            discountType: response.discountType,
            condition: response.condition, // Added missing property
            minOrderAmount: response.minOrderAmount || null, // Assign from response, handle null
            expirationDate: response.expirationDate || null, // Assign from response, handle null
            isActive: true // Assuming it's active if applied
          };
          this.totalAfterCoupon = this.cartSummary!.totalPrice - response.discountAmount;
          console.log('Coupon applied successfully:', response);
        } else {
          this.appliedCoupon = null;
          this.totalAfterCoupon = this.cartSummary!.totalPrice;
          console.warn('Coupon not applied:', response.message);
          alert(response.message);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error applying coupon:', err);
        this.appliedCoupon = null;
        this.totalAfterCoupon = this.cartSummary!.totalPrice;
        alert('Error applying coupon. Please try again.');
        this.cdr.detectChanges();
      }
    });
  }

  selectCoupon(coupon: CouponResponse): void {
    this.couponCode = coupon.code;
    this.applyCoupon();
  }

  placeOrder(): void {
    if (!this.userId || !this.restaurantId || !this.cartSummary || !this.selectedAddressId) {
      alert('Please ensure all details are selected (user, restaurant, cart, address).');
      return;
    }

    const orderRequest = {
      userId: this.userId,
      restaurantId: this.restaurantId,
      addressId: this.selectedAddressId,
      paymentMethod: this.selectedPaymentMethod,
      couponCode: this.appliedCoupon ? this.appliedCoupon.code : null,
      orderItems: this.cartSummary.items.map(item => ({ menuItemId: item.menuItemId, quantity: item.quantity }))
    };

    // Need new backend endpoint: POST /api/Order
    this.http.post<any>(`${this.apiUrl}/Order`, orderRequest).subscribe({
      next: (response) => {
        console.log('Order placed successfully:', response);
        alert('Order placed successfully!');
        this.router.navigate(['/user/view-orders']); // Navigate to orders page
      },
      error: (err) => {
        console.error('Error placing order:', err);
        alert('Failed to place order. Please try again.');
      }
    });
  }
}