import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { OrderResponse } from '../../../../common/interfaces/responses/order-response';
import { OrderItemResponse } from '../../../../common/interfaces/responses/order-item-response';

interface ApiResponse extends HttpResponse<any> {
  body: any[];
  headers: any;
}

@Component({
  selector: 'app-manage-orders',
  templateUrl: './manage-orders.component.html',
  styleUrls: ['./manage-orders.component.css'],
  standalone: false
})
export class ManageOrdersComponent implements OnInit {
  orders: any[] = [];
  orderStatuses: string[] = ['Pending', 'Processing', 'Delivered', 'Cancelled'];

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  totalPages: number = 0;

  showInfoDialog: boolean = false;
  infoDialogTitle: string = '';
  infoDialogMessage: string = '';

  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const url = `${this.apiUrl}/Order?PageNumber=${this.currentPage}&PageSize=${this.pageSize}`;

    this.http.get<any>(url, { observe: 'response' }).subscribe({
      next: (response: HttpResponse<any>) => {
        this.orders = response.body.result || [];
        const paginationHeader = response.headers.get('X-Pagination');
        if (paginationHeader) {
          const paginationData = JSON.parse(paginationHeader);
          this.currentPage = paginationData.CurrentPage;
          this.pageSize = paginationData.PageSize;
          this.totalCount = paginationData.TotalCount;
          this.totalPages = paginationData.TotalPages;
        }
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.openInfoDialog('Error', 'Failed to load orders.');
      }
    });
  }

  updateOrderStatus(order: OrderResponse): void {
    // The backend expects a string status, not the whole order object
    this.http.put(`${this.apiUrl}/Order/${order.id}`, `"${order.status}"`, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    }).subscribe({
      next: () => {
        this.loadOrders(); // Reload to ensure data consistency
        this.openInfoDialog('Success', 'Order status updated successfully!');
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error updating order status:', err);
        let errorMessage = 'An unexpected error occurred.';
        if (err.error && err.error.responseException && err.error.responseException.exceptionMessage) {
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

  onPageChange(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.loadOrders();
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize;
    this.currentPage = 1; // Reset to first page when page size changes
    this.loadOrders();
  }

  openInfoDialog(title: string, message: string): void {
    this.infoDialogTitle = title;
    this.infoDialogMessage = message;
    this.showInfoDialog = true;
  }

  closeInfoDialog(): void {
    this.showInfoDialog = false;
  }

  onStatusChange(order: OrderResponse): void {
    this.updateOrderStatus(order);
  }
}