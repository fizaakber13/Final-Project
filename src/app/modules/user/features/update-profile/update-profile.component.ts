
import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { forkJoin, Observable } from 'rxjs';
import { UserService } from '../../../../common/services/user.service'; // Import UserService
import { UserResponse } from '../../../../common/interfaces/responses/user-response';
import { AddressResponse } from '../../../../common/interfaces/responses/address-response';
import { ApiResponse } from '../../../../common/interfaces/responses/api-response';

@Component({
  selector: 'app-update-profile',
  templateUrl: './update-profile.component.html',
  styleUrls: ['./update-profile.component.css'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UpdateProfileComponent implements OnInit {
  profileForm: FormGroup;
  addressForm: FormGroup;
  user: UserResponse | null = null;
  addresses: AddressResponse[] = [];
  editingAddressId: number | null = null;
  private userId: number | null = null; // Changed to null, will be set from UserService

  private apiUrl = environment.baseUrl;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private userService: UserService // Inject UserService
  ) {
    this.profileForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });

    this.addressForm = this.fb.group({
      id: [0],
      line: ['', Validators.required],
      label: ['', Validators.required],
      isDefault: [false]
    });
  }

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId(); // Get user ID
    if (!this.userId) {
      console.error('User ID not found. Please log in.');
      // Optionally redirect to login page
      return;
    }
    this.loadUserProfile();
    this.loadUserAddresses();
  }

  loadUserProfile(): void {
    if (!this.userId) return; // Ensure userId is available
    this.http.get<ApiResponse<UserResponse>>(`${this.apiUrl}/User/${this.userId}`).subscribe({
      next: (response) => {
        this.user = response.result;
        this.profileForm.patchValue(this.user);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading user profile:', err);
      }
    });
  }

  loadUserAddresses(): void {
    if (!this.userId) return; // Ensure userId is available
    this.http.get<ApiResponse<AddressResponse[]>>(`${this.apiUrl}/User/${this.userId}/addresses`).subscribe({
      next: (response) => {
        this.addresses = response.result;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading user addresses:', err);
      }
    });
  }

  updateProfile(): void {
    if (this.profileForm.valid && this.user && this.userId) {
      const updatedUser: UserResponse = { ...this.user, ...this.profileForm.value };
      this.http.put<void>(`${this.apiUrl}/User/${this.userId}`, updatedUser).subscribe({
        next: () => {
          console.log('Profile updated successfully!');
          this.loadUserProfile(); // Reload to ensure consistency
        },
        error: (err) => {
          console.error('Error updating profile:', err);
        }
      });
    }
  }

  addAddress(): void {
    if (this.addressForm.valid && this.userId) {
      const newAddress: AddressResponse = { ...this.addressForm.value, userId: this.userId };
      this.http.post<ApiResponse<AddressResponse>>(`${this.apiUrl}/v1/Address`, newAddress).subscribe({
        next: (response) => {
          console.log('Address added successfully!', response.result);
          this.addressForm.reset({ id: 0, isDefault: false });
          this.loadUserAddresses();
        },
        error: (err) => {
          console.error('Error adding address:', err);
        }
      });
    }
  }

  editAddress(address: AddressResponse): void {
    this.editingAddressId = address.id;
    this.addressForm.patchValue(address);
  }

  updateAddress(): void {
    if (this.addressForm.valid && this.editingAddressId && this.userId) {
      const updatedAddress: AddressResponse = { ...this.addressForm.value, userId: this.userId, id: this.editingAddressId };
      this.http.put<void>(`${this.apiUrl}/v1/Address/${this.editingAddressId}`, updatedAddress).subscribe({
        next: () => {
          console.log('Address updated successfully!');
          this.editingAddressId = null;
          this.addressForm.reset({ id: 0, isDefault: false });
          this.loadUserAddresses();
        },
        error: (err) => {
          console.error('Error updating address:', err);
        }
      });
    }
  }

  cancelEdit(): void {
    this.editingAddressId = null;
    this.addressForm.reset({ id: 0, isDefault: false });
  }

  deleteAddress(addressId: number): void {
    this.http.delete<void>(`${this.apiUrl}/v1/Address/${addressId}`).subscribe({
      next: () => {
        console.log('Address deleted successfully!');
        this.loadUserAddresses();
      },
      error: (err) => {
        console.error('Error deleting address:', err);
      }
    });
  }

  setDefaultAddress(selectedAddress: AddressResponse): void {
    if (!this.userId) return; // Ensure userId is available
    const updates: Observable<void>[] = [];

    this.addresses.forEach((addr: AddressResponse) => {
      const isDefault = (addr.id === selectedAddress.id);
      if (addr.isDefault !== isDefault) {
        updates.push(this.http.put<void>(`${this.apiUrl}/v1/Address/${addr.id}`, { ...addr, isDefault, userId: this.userId }));
      }
    });

    if (updates.length > 0) {
      forkJoin(updates).subscribe({
        next: () => {
          console.log('Default address updated.');
          this.loadUserAddresses(); // Reload to reflect changes
        },
        error: (err) => {
          console.error('Error setting default address:', err);
        }
      });
    }
  }
}
