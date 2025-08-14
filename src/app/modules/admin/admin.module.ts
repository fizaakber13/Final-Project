
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminLayoutComponent } from './components/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './features/dashboard/admin-dashboard.component';
import { ManageRestaurantsComponent } from './features/manage-restaurants/manage-restaurants.component';
import { ManageUsersComponent } from './features/manage-users/manage-users.component';
import { ManageOrdersComponent } from './features/manage-orders/manage-orders.component';
import { ManageCouponsComponent } from './features/manage-coupons/manage-coupons.component';
import { ProfileComponent } from './features/profile/profile.component';
import { ManageMenuComponent } from './features/manage-menu/manage-menu.component';
import { RouterModule } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { InfoDialogComponent } from '../../common/components/info-dialog/info-dialog.component';
import { ButtonComponent } from '../../common/components/button/button.component';


@NgModule({
  declarations: [
    AdminLayoutComponent,
    AdminDashboardComponent,
    ManageRestaurantsComponent,
    ManageUsersComponent,
    ManageOrdersComponent,
    ManageCouponsComponent,
    ProfileComponent,
    ManageMenuComponent,
   
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    RouterModule,
    FormsModule,
    InfoDialogComponent,
    ButtonComponent
  ],
  providers: [
    provideHttpClient(withInterceptorsFromDi())
  ]
})
export class AdminModule { }
