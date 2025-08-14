import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { CartItem } from '../../../../common/interfaces/requests/create-cart-item-request';
import { ApiResponse, ApiResponseNullable } from '../../../../common/interfaces/responses/api-response';
import { UserService } from '../../../../common/services/user.service'; // Import User Service
import { MenuItemResponse } from '../../../../common/interfaces/responses/menu-item-response';

@Component({
  selector: 'app-view-menu',
  templateUrl: './view-menu.component.html',
  styleUrls: ['./view-menu.component.css'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush // Added OnPush strategy
})
export class ViewMenuComponent implements OnInit {
  menuItems: (MenuItemResponse & { quantityInCart: number })[] = [];
  restaurantId: number | null = null;
  restaurantName: string = 'Restaurant Menu'; // To display in the title
  private userId: number | null = null; // Changed to null, will be set from UserService

  private apiUrl = environment.baseUrl;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private userService: UserService // Inject UserService
  ) { }

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId(); // Get user ID
    if (!this.userId) {
      console.error('User ID not found. Please log in.');
      // Optionally redirect to login page
      return;
    }

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.restaurantId = +id; // Convert string to number
        this.loadMenuItems(this.restaurantId);
        this.loadRestaurantName(this.restaurantId);
      }
    });
  }

  loadMenuItems(restaurantId: number): void {
    this.http.get<ApiResponse<MenuItemResponse[]>>(`${this.apiUrl}/MenuItem/by-restaurant/${restaurantId}`).subscribe({
      next: (response) => {
        this.menuItems = response.result.map((item: MenuItemResponse) => ({ ...item, quantityInCart: 0 }));
        if (this.userId) {
          this.loadUserCart(this.userId);
        }
        this.cdr.detectChanges(); // Trigger change detection after menu items are loaded
      },
      error: (err) => {
        console.error('Error loading menu items:', err);
      }
    });
  }

  loadUserCart(userId: number): void {
    this.http.get<any>(`${this.apiUrl}/CartItem/user/${userId}`).subscribe({
      next: (response) => {
        const cartItems: CartItem[] = response.result || response; // Adjust based on actual API response structure
        cartItems.forEach(cartItem => {
          const menuItem = this.menuItems.find(item => item.id === cartItem.menuItemId);
          if (menuItem) {
            menuItem.quantityInCart = cartItem.quantity;
          }
        });
        this.cdr.detectChanges(); // Trigger change detection after cart items are loaded
      },
      error: (err) => {
        console.error('Error loading user cart:', err);
      }
    });
  }

  loadRestaurantName(restaurantId: number): void {
    this.http.get<any>(`${this.apiUrl}/Restaurant/${restaurantId}`).subscribe({
      next: (response) => {
        if (response.result && response.result.name) {
          this.restaurantName = response.result.name;
        } else if (response.name) {
          this.restaurantName = response.name;
        }
        this.cdr.detectChanges(); // Trigger change detection after restaurant name is loaded
      },
      error: (err) => {
        console.error('Error loading restaurant name:', err);
      }
    });
  }

  addToCart(menuItem: MenuItemResponse & { quantityInCart: number }): void {
    if (!this.userId) return; // Ensure userId is available
    const requestBody = { userId: this.userId, menuItemId: menuItem.id, quantity: 1 };
    this.http.post<ApiResponse<CartItem>>(`${this.apiUrl}/CartItem/add-or-update`, requestBody).subscribe({
      next: (response) => {
        menuItem.quantityInCart = response.result.quantity;
        console.log('Item added to cart:', response, 'New quantityInCart:', menuItem.quantityInCart);
        this.cdr.detectChanges(); // Trigger change detection
      },
      error: (err) => {
        console.error('Error adding to cart:', err);
      }
    });
  }

  increaseQuantity(menuItem: MenuItemResponse & { quantityInCart: number }): void {
    if (!this.userId) return; // Ensure userId is available
    const requestBody = { userId: this.userId, menuItemId: menuItem.id, quantity: 1 };
    this.http.post<ApiResponse<CartItem>>(`${this.apiUrl}/CartItem/add-or-update`, requestBody).subscribe({
      next: (response) => {
        menuItem.quantityInCart = response.result.quantity;
        console.log('Quantity increased:', response, 'New quantityInCart:', menuItem.quantityInCart);
        this.cdr.detectChanges(); // Trigger change detection
      },
      error: (err) => {
        console.error('Error increasing quantity:', err);
      }
    });
  }

  decreaseQuantity(menuItem: MenuItemResponse & { quantityInCart: number }): void {
    if (!this.userId) return; // Ensure userId is available
    const requestBody = { userId: this.userId, menuItemId: menuItem.id, quantity: 1 };
    this.http.post<ApiResponseNullable<CartItem>>(`${this.apiUrl}/CartItem/remove-or-decrement`, requestBody).subscribe({
      next: (response) => {
        if (response && response.result) {
          menuItem.quantityInCart = response.result.quantity;
          console.log('Quantity decreased:', response, 'New quantityInCart:', menuItem.quantityInCart);
        } else {
          // Item was fully removed (quantity became 0)
          menuItem.quantityInCart = 0;
          console.log('Item removed from cart. New quantityInCart:', menuItem.quantityInCart);
        }
        this.cdr.detectChanges(); // Trigger change detection
      },
      error: (err) => {
        console.error('Error decreasing quantity:', err);
      }
    });
  }
}
