import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface Coupon {
  id: number;
  code: string;
  discountAmount: number;
  discountType: string;
  condition: string;
  minOrderAmount?: number;
  expirationDate?: string; 
  isActive: boolean;
}

interface CreateCouponRequest {
  code: string;
  discountAmount: number;
  discountType: string;
  condition: string;
  minOrderAmount?: number;
  expirationDate?: string; // Use string for date to API
  isActive: boolean;
}

interface ApiResponse extends HttpResponse<any> {
  body: any[];
  headers: any;
}

@Component({
  selector: 'app-manage-coupons',
  templateUrl: './manage-coupons.component.html',
  styleUrls: ['./manage-coupons.component.css'],
  standalone: false
})
export class ManageCouponsComponent implements OnInit {
  coupons: any[] = [];
  selectedCoupon: Coupon | null = null;
  newCoupon: CreateCouponRequest = {
    code: '',
    discountAmount: 0,
    discountType: 'Flat',
    condition: '',
    isActive: true
  };
  searchTerm: string = '';

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  totalPages: number = 0;

  discountTypes: string[] = ['Flat', 'Percentage'];

  showInfoDialog: boolean = false;
  infoDialogTitle: string = '';
  infoDialogMessage: string = '';

  private apiUrl = environment.baseUrl;
  private searchTerms = new Subject<string>();

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadCoupons();

    this.searchTerms.pipe(
      debounceTime(300),
      distinctUntilChanged(),
    ).subscribe(term => {
      this.currentPage = 1; // Reset to first page on new search
      this.loadCoupons(term);
    });
  }

  loadCoupons(searchTerm: string = ''): void {
    const url = `${this.apiUrl}/Coupon?PageNumber=${this.currentPage}&PageSize=${this.pageSize}`;
    const searchUrl = searchTerm ? `${url}&SearchTerm=${searchTerm}` : url;

    this.http.get<any>(searchUrl, { observe: 'response' }).subscribe({
      next: (response: HttpResponse<any>) => {
        this.coupons = response.body.result || [];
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
        console.error('Error loading coupons:', err);
        this.openInfoDialog('Error', 'Failed to load coupons.');
      }
    });
  }

  addCoupon(): void {
    this.http.post<Coupon>(`${this.apiUrl}/Coupon`, this.newCoupon).subscribe({
      next: (data) => {
        this.loadCoupons(); // Reload to ensure data consistency
        this.clearForm();
        this.openInfoDialog('Success', 'Coupon added successfully!');
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error adding coupon:', err);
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

  editCoupon(coupon: Coupon): void {
    this.selectedCoupon = { ...coupon };
    this.newCoupon = { ...coupon }; // Populate form for editing
    // Format expirationDate for input type="date"
    if (this.selectedCoupon.expirationDate) {
      this.selectedCoupon.expirationDate = new Date(this.selectedCoupon.expirationDate).toISOString().split('T')[0];
    }
  }

  updateCoupon(): void {
    if (this.selectedCoupon) {
      this.http.put(`${this.apiUrl}/Coupon/${this.selectedCoupon.id}`, this.selectedCoupon).subscribe({
        next: () => {
          this.loadCoupons(); // Reload to ensure data consistency
          this.clearForm();
          this.openInfoDialog('Success', 'Coupon updated successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error updating coupon:', err);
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
  }

  deleteCoupon(id: number): void {
    if (confirm('Are you sure you want to delete this coupon?')) {
      this.http.delete(`${this.apiUrl}/Coupon/${id}`).subscribe({
        next: () => {
          this.loadCoupons(); // Reload to ensure data consistency
          this.openInfoDialog('Success', 'Coupon deleted successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error deleting coupon:', err);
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
  }

  clearForm(): void {
    this.selectedCoupon = null;
    this.newCoupon = {
      code: '',
      discountAmount: 0,
      discountType: 'Flat',
      condition: '',
      isActive: true
    };
  }

  onPageChange(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.loadCoupons(this.searchTerm);
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize;
    this.currentPage = 1; // Reset to first page when page size changes
    this.loadCoupons(this.searchTerm);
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