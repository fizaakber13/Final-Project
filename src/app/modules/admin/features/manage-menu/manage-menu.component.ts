import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

interface Restaurant {
  id: number;
  name: string;
}

interface MenuItem {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  rating: number;
  restaurantId: number;
}

interface CreateMenuItemRequest {
  name: string;
  category: string;
  description: string;
  price: number;
  rating: number;
  restaurantId: number;
}

interface ApiResponse extends HttpResponse<any> {
  body: any[];
  headers: any;
}

@Component({
  selector: 'app-manage-menu',
  templateUrl: './manage-menu.component.html',
  styleUrls: ['./manage-menu.component.css'],
  standalone: false
})
export class ManageMenuComponent implements OnInit {
  restaurants: Restaurant[] = [];
  menuItems: any[] = [];
  selectedRestaurantId: number | null = null;
  selectedMenuItem: MenuItem | null = null; // For editing
  newMenuItem: CreateMenuItemRequest = {
    name: '',
    category: '',
    description: '',
    price: 0,
    rating: 0,
    restaurantId: 0
  };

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
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.http.get<any>(`${this.apiUrl}/Restaurant`, { observe: 'response' }).subscribe({
      next: (response: HttpResponse<any>) => {
        this.restaurants = response.body.result as Restaurant[];
      },
      error: (err) => {
        console.error('Error loading restaurants:', err);
        this.openInfoDialog('Error', 'Failed to load restaurants.');
      }
    });
  }

  onRestaurantSelect(event: any): void {
    const restaurantId = event.target.value;
    console.log('Selected Restaurant ID:', restaurantId);
    if (restaurantId) {
      this.selectedRestaurantId = Number(restaurantId);
      this.newMenuItem.restaurantId = this.selectedRestaurantId;
      this.currentPage = 1; // Reset to first page on new restaurant selection
      this.loadMenuItems(this.selectedRestaurantId);
    } else {
      this.selectedRestaurantId = null;
      this.menuItems = [];
      this.totalCount = 0;
      this.totalPages = 0;
    }
  }

  loadMenuItems(restaurantId: number): void {
    console.log('Loading menu items for restaurant ID:', restaurantId);
    const url = `${this.apiUrl}/MenuItem/by-restaurant/${restaurantId}?PageNumber=${this.currentPage}&PageSize=${this.pageSize}`;

    this.http.get<any>(url, { observe: 'response' }).subscribe({
      next: (response: HttpResponse<any>) => {
        console.log('Menu items received from API:', response);
        this.menuItems = response.body.result || [];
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
        console.error(`Error loading menu items for restaurant ${restaurantId}:`, err);
        this.menuItems = []; // Clear menu items on error
        this.totalCount = 0;
        this.totalPages = 0;
        this.openInfoDialog('Error', 'Failed to load menu items for this restaurant.');
      }
    });
  }

  addMenuItem(): void {
    if (!this.selectedRestaurantId) {
      this.openInfoDialog('Error', 'Please select a restaurant first.');
      return;
    }

    this.http.post<MenuItem>(`${this.apiUrl}/MenuItem`, this.newMenuItem).subscribe({
      next: (data) => {
        this.loadMenuItems(this.selectedRestaurantId!);
        this.clearForm();
        this.openInfoDialog('Success', 'Menu item added successfully!');
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error adding menu item:', err);
        let errorMessage = 'An unexpected error occurred.';
        if (err.error && err.error.responseException && err.error.responseException.exceptionMessage) {
          errorMessage = err.error.responseException.exceptionMessage;
        } else if (err.error && err.error.message) {
          errorMessage = err.error.message;
        }
        this.openInfoDialog('Error', errorMessage);
      }
    });
  }

  editMenuItem(item: MenuItem): void {
    this.selectedMenuItem = { ...item };
    this.newMenuItem = { ...item }; // Populate form for editing
  }

  updateMenuItem(): void {
    if (!this.selectedMenuItem) return;

    this.http.put<MenuItem>(`${this.apiUrl}/MenuItem/${this.selectedMenuItem.id}`, this.newMenuItem).subscribe({
      next: (data) => {
        this.loadMenuItems(this.selectedRestaurantId!);
        this.clearForm();
        this.openInfoDialog('Success', 'Menu item updated successfully!');
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error updating menu item:', err);
        let errorMessage = 'An unexpected error occurred.';
        if (err.error && err.error.responseException && err.error.responseException.exceptionMessage) {
          errorMessage = err.error.responseException.exceptionMessage;
        } else if (err.error && err.error.message) {
          errorMessage = err.error.message;
        }
        this.openInfoDialog('Error', errorMessage);
      }
    });
  }

  deleteMenuItem(id: number): void {
    if (confirm('Are you sure you want to delete this menu item?')) {
      this.http.delete(`${this.apiUrl}/MenuItem/${id}`).subscribe({
        next: () => {
          this.loadMenuItems(this.selectedRestaurantId!);
          this.openInfoDialog('Success', 'Menu item deleted successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error deleting menu item:', err);
          let errorMessage = 'An unexpected error occurred.';
          if (err.error && err.error.responseException && err.error.responseException.exceptionMessage) {
            errorMessage = err.error.responseException.exceptionMessage;
          } else if (err.error && err.error.message) {
            errorMessage = err.error.message;
          }
          this.openInfoDialog('Error', errorMessage);
        }
      });
    }
  }

  clearForm(): void {
    this.selectedMenuItem = null;
    this.newMenuItem = {
      name: '',
      category: '',
      description: '',
      price: 0,
      rating: 0,
      restaurantId: this.selectedRestaurantId || 0
    };
  }

  onPageChange(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.loadMenuItems(this.selectedRestaurantId!);
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize;
    this.currentPage = 1; // Reset to first page when page size changes
    this.loadMenuItems(this.selectedRestaurantId!);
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
