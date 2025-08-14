import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface User {
  id: number;
  name: string;
  email: string;
}

interface ApiResponse extends HttpResponse<any> {
  body: any[];
  headers: any;
}

@Component({
  selector: 'app-manage-users',
  templateUrl: './manage-users.component.html',
  styleUrls: ['./manage-users.component.css'],
  standalone: false
})
export class ManageUsersComponent implements OnInit {
  users: any[] = [];
  selectedUser: User | null = null;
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
    this.loadUsers();

    this.searchTerms.pipe(
      debounceTime(300),
      distinctUntilChanged(),
    ).subscribe(term => {
      this.currentPage = 1; // Reset to first page on new search
      this.loadUsers(term);
    });
  }

  loadUsers(searchTerm: string = ''): void {
    const url = `${this.apiUrl}/User?PageNumber=${this.currentPage}&PageSize=${this.pageSize}`;
    const searchUrl = searchTerm ? `${url}&SearchTerm=${searchTerm}` : url;

    this.http.get<any>(searchUrl, { observe: 'response' }).subscribe({
      next: (response: HttpResponse<any>) => {
        this.users = response.body.result || [];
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
        console.error('Error loading users:', err);
        this.openInfoDialog('Error', 'Failed to load users.');
      }
    });
  }

  editUser(user: User): void {
    this.selectedUser = { ...user }; // Create a copy for editing
  }

  updateUser(): void {
    if (this.selectedUser) {
      this.http.put(`${this.apiUrl}/User/${this.selectedUser.id}`, this.selectedUser).subscribe({
        next: () => {
          this.loadUsers(); // Reload to ensure data consistency
          this.clearForm();
          this.openInfoDialog('Success', 'User updated successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error updating user:', err);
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

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.http.delete(`${this.apiUrl}/User/${id}`).subscribe({
        next: () => {
          this.loadUsers(); // Reload to ensure data consistency
          this.openInfoDialog('Success', 'User deleted successfully!');
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error deleting user:', err);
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
    this.selectedUser = null;
  }

  onPageChange(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.loadUsers(this.searchTerm);
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = newSize;
    this.currentPage = 1; // Reset to first page when page size changes
    this.loadUsers(this.searchTerm);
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
