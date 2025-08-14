import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface Restaurant {
  id: number;
  name: string;
  email: string;
  cuisine: string;
  address: string;
  rating: number;
  contact: string;
}

interface CreateRestaurantRequest {
  name: string;
  email: string;
  cuisine: string;
  address: string;
  rating: number;
  contact: string;
}

// Update ApiResponse to reflect the full HTTP response with headers
interface ApiResponse extends HttpResponse<any> {
  body: any[];
  headers: any;
}

@Component({
  selector: 'app-manage-restaurants',
  templateUrl: './manage-restaurants.component.html',
  styleUrls: ['./manage-restaurants.component.css'],
  standalone: false
})
export class ManageRestaurantsComponent implements OnInit {
  restaurants: any[] = [];
  selectedRestaurant: Restaurant | null = null;
  newRestaurant: CreateRestaurantRequest = {
    name: '',
    email: '',
    cuisine: '',
    address: '',
    rating: 0,
    contact: ''
  };

  searchTerm: string = '';

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  totalPages: number = 0;

  showInfoDialog: boolean = false;
  infoDialogTitle: string = '';
  infoDialogMessage: string = '';

  private apiUrl = environment.baseUrl;

  private searchTerms = new Subject<string>();

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    console.log('ManageRestaurantsComponent: ngOnInit called.');
    this.loadRestaurants();

    this.searchTerms.pipe(
      debounceTime(300),
      distinctUntilChanged(),
    ).subscribe(term => {
      this.currentPage = 1; // Reset to first page on new search
      this.loadRestaurants(term);
    });
  }

  loadRestaurants(searchTerm: string = ''): void {
    console.log('ManageRestaurantsComponent: loadRestaurants called.');
    const url = `${this.apiUrl}/Restaurant?PageNumber=${this.currentPage}&PageSize=${this.pageSize}`;
    const searchUrl = searchTerm ? `${url}&SearchTerm=${searchTerm}` : url;
    console.log('ManageRestaurantsComponent: API URL:', searchUrl);

    this.http.get<any>(searchUrl, { observe: 'response' }).subscribe({
      next: (response: HttpResponse<any>) => {
        console.log('ManageRestaurantsComponent: Raw API response:', response);
        this.restaurants = response.body.result || [];
        console.log('ManageRestaurantsComponent: restaurants array after assignment:', this.restaurants);
        const paginationHeader = response.headers.get('X-Pagination');
        console.log('ManageRestaurantsComponent: X-Pagination header:', paginationHeader);
        if (paginationHeader) {
          const paginationData = JSON.parse(paginationHeader);
          console.log('ManageRestaurantsComponent: Pagination data:', paginationData);
          this.currentPage = paginationData.CurrentPage;
          this.pageSize = paginationData.PageSize;
          this.totalCount = paginationData.TotalCount;
          this.totalPages = paginationData.TotalPages;
        }
      },
      error: (err) => {
        console.error('Error loading restaurants:', err);
        this.openInfoDialog('Error', 'Failed to load restaurants.');
      }
    });
  }

  addRestaurant(): void {
    this.http.post<Restaurant>(`${this.apiUrl}/Restaurant`, this.newRestaurant).subscribe({
      next: (data) => {
        this.loadRestaurants(); // Reload to ensure data consistency
        this.clearForm();
        this.openInfoDialog('Success', 'Restaurant added successfully!');
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error adding restaurant:', err);
        let errorMessage = 'An unexpected error occurred.';
        if (err.status === 409 && err.error && err.error.responseException && err.error.responseException.exceptionMessage && err.error.responseException.exceptionMessage.includes('Email already exists')) {
          errorMessage = 'Restaurant account already exists.';
        } else if (err.error && err.error.responseException && err.error.responseException.exceptionMessage) {
            errorMessage = err.error.responseException.exceptionMessage;
        } else if (err.error && err.error.message) {
          errorMessage = err.error.message;
        }
        this.openInfoDialog('Error', errorMessage);
      }
    });
  }

  editRestaurant(restaurant: Restaurant): void {
    this.selectedRestaurant = { ...restaurant }; // Create a copy for editing
  }

  updateRestaurant(): void {
    if (this.selectedRestaurant) {
      this.http.put<Restaurant>(`${this.apiUrl}/Restaurant/${this.selectedRestaurant.id}`, this.selectedRestaurant).subscribe({
        next: (data) => {
          this.loadRestaurants(); // Reload to ensure data consistency
          this.clearForm();
          this.openInfoDialog('Success', 'Restaurant updated successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error updating restaurant:', err);
          let errorMessage = 'An unexpected error occurred.';
          if (err.status === 409 && err.error && err.error.responseException && err.error.responseException.exceptionMessage && err.error.responseException.exceptionMessage.includes('Email already exists')) {
            errorMessage = 'Restaurant account already exists.';
          }
          else if (err.error && err.error.responseException && err.error.responseException.exceptionMessage) {
            errorMessage = err.error.responseException.exceptionMessage;
          } else if (err.error && err.error.message) {
            errorMessage = err.error.message;
          }
          this.openInfoDialog('Error', errorMessage);
        }
      });
    }
  }

  deleteRestaurant(id: number): void {
    if (confirm('Are you sure you want to delete this restaurant?')) {
      this.http.delete(`${this.apiUrl}/Restaurant/${id}`).subscribe({
        next: () => {
          this.loadRestaurants(); // Reload to ensure data consistency
          this.openInfoDialog('Success', 'Restaurant deleted successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error deleting restaurant:', err);
          let errorMessage = 'An unexpected error occurred.';
          if (err.error && err.error.message) {
            errorMessage = err.error.message;
          }
          this.openInfoDialog('Error', errorMessage);
        }
      });
    }
  }

  clearForm(): void {
    this.selectedRestaurant = null;
    this.newRestaurant = {
      name: '',
      email: '',
      cuisine: '',
      address: '',
      rating: 0,
      contact: ''
    };
  }

  onPageChange(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.loadRestaurants(this.searchTerm);
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize;
    this.currentPage = 1; // Reset to first page when page size changes
    this.loadRestaurants(this.searchTerm);
  }

  onSearchTermChange(term: string): void {
    this.searchTerm = term;
    this.searchTerms.next(term);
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