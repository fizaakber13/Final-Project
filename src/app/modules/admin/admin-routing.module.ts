
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../common/guards/auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { AdminLayoutComponent } from './components/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './features/dashboard/admin-dashboard.component';
import { ManageRestaurantsComponent } from './features/manage-restaurants/manage-restaurants.component';
import { ManageUsersComponent } from './features/manage-users/manage-users.component';
import { ManageOrdersComponent } from './features/manage-orders/manage-orders.component';
import { ManageCouponsComponent } from './features/manage-coupons/manage-coupons.component';
import { ProfileComponent } from './features/profile/profile.component';
import { ManageMenuComponent } from './features/manage-menu/manage-menu.component';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AuthGuard, AdminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'manage-restaurants', component: ManageRestaurantsComponent },
      { path: 'manage-users', component: ManageUsersComponent },
      { path: 'manage-orders', component: ManageOrdersComponent },
      { path: 'manage-coupons', component: ManageCouponsComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'manage-menu', component: ManageMenuComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
