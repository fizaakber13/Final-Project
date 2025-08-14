import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../../environments/environment';
import { UserService } from '../../../../common/services/user.service';
import { OrderResponse } from '../../../../common/interfaces/responses/order-response';
import { OrderItemResponse } from '../../../../common/interfaces/responses/order-item-response';
import { ApiResponse } from '../../../../common/interfaces/responses/api-response';

@Component({
  selector: 'app-view-orders',
  templateUrl: './view-orders.component.html',
  styleUrls: ['./view-orders.component.css'],
  standalone: false
})
export class ViewOrdersComponent implements OnInit {
  orders: OrderResponse[] = [];
  userId: number | null = null;

  showInfoDialog: boolean = false;
  infoDialogTitle: string = '';
  infoDialogMessage: string = '';

  private apiUrl = environment.baseUrl;

  constructor(
    private http: HttpClient,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    console.log('ViewOrdersComponent: ngOnInit called');
    this.userId = this.userService.getCurrentUserId();
    console.log('ViewOrdersComponent: userId:', this.userId);

    if (!this.userId) {
      console.error('User ID not found. Please log in.');
      this.openInfoDialog('Error', 'User not logged in. Please log in to view your orders.');
      this.router.navigate(['/auth/login']); // Redirect to login page
      return;
    }
    this.loadOrders(this.userId);
    console.log('ViewOrdersComponent: loadOrders called');
  }

  loadOrders(userId: number): void {
    console.log('ViewOrdersComponent: loadOrders method entered for userId:', userId);
    this.http.get<ApiResponse<OrderResponse[]>>(`${this.apiUrl}/Order/user/${userId}`).subscribe({
      next: (response) => {
        console.log('Raw orders data from API:', response);
        this.orders = response.result;
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.openInfoDialog('Error', 'Failed to load your orders.');
      }
    });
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
