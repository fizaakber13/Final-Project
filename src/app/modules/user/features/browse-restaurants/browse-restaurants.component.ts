
import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { Router } from '@angular/router';
import { RestaurantResponse } from '../../../../common/interfaces/responses/restaurant-response';
import { ApiResponse } from '../../../../common/interfaces/responses/api-response';

@Component({
  selector: 'app-browse-restaurants',
  templateUrl: './browse-restaurants.component.html',
  styleUrls: ['./browse-restaurants.component.css'],
  standalone: false
})
export class BrowseRestaurantsComponent implements OnInit {
  restaurants: RestaurantResponse[] = [];

  private apiUrl = environment.baseUrl;

  constructor(private http: HttpClient, private router: Router) { }

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.http.get<ApiResponse<RestaurantResponse[]>>(`${this.apiUrl}/Restaurant`).subscribe({
      next: (response) => {
        this.restaurants = response.result;
      },
      error: (err) => {
        console.error('Error loading restaurants:', err);
      }
    });
  }

  viewMenu(id: number): void {
    this.router.navigate(['/user/restaurants', id, 'menu']);
  }
}
