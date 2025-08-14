
import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../../common/services/user.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: false 
})
export class DashboardComponent implements OnInit {
  dashboardData: any;

  constructor(private userService: UserService) { }

  ngOnInit(): void {
    this.userService.getDashboardData().subscribe(
      (response) => {
        this.dashboardData = response;
      },
      (error) => {
        // Handle error
      }
    );
  }

}
