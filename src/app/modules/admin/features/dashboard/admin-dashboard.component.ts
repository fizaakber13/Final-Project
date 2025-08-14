import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AdminService } from '../../services/admin.service';

interface Order {
  id: number;
  status: string;
  orderDate: string; // Assuming orderDate is a string from API
  userId: number;
  restaurantId: number;
  // Add other order properties if needed
}

interface User {
  id: number;
  name: string;
}

interface Restaurant {
  id: number;
  name: string;
}

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
  standalone: false
})
export class AdminDashboardComponent implements OnInit {
  totalUsers: number = 0;
  totalRestaurants: number = 0;
  totalOrders: number = 0;
  pendingOrders: number = 0;
  pendingOrdersList: any[] = [];

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    forkJoin({
      users: this.adminService.getUsers(),
      restaurants: this.adminService.getRestaurants(),
      orders: this.adminService.getOrders()
    }).subscribe({
      next: (data) => {
        this.totalUsers = data.users.result.length;
        this.totalRestaurants = data.restaurants.result.length;
        this.totalOrders = data.orders.result.length;
        
        const allOrders = data.orders.result as Order[];
        const pending = allOrders.filter(o => o.status === 'Pending');
        this.pendingOrders = pending.length;

        this.pendingOrdersList = pending.map(order => {
          const user = (data.users.result as User[]).find(u => u.id === order.userId);
          const restaurant = (data.restaurants.result as Restaurant[]).find(r => r.id === order.restaurantId);
          return {
            message: `Order #${order.id} from ${user ? user.name : 'Unknown User'} at ${restaurant ? restaurant.name : 'Unknown Restaurant'}`,
            time: new Date(order.orderDate).toLocaleTimeString()
          };
        });
      },
      error: (err) => {
        console.error('Error loading dashboard data:', err);
        // Optionally, display an error message to the user
      }
    });
  }
}