import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../../common/guards/auth.guard';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { BrowseRestaurantsComponent } from './features/browse-restaurants/browse-restaurants.component';
import { ViewCartComponent } from './features/view-cart/view-cart.component';
import { ViewOrdersComponent } from './features/view-orders/view-orders.component';
import { UpdateProfileComponent } from './features/update-profile/update-profile.component';
import { ContactSupportComponent } from './features/contact-support/contact-support.component';
import { ViewMenuComponent } from './features/view-menu/view-menu.component';
import { OrderConfirmationComponent } from './features/order-confirmation/order-confirmation.component'; // Import OrderConfirmationComponent
import { UserLayoutComponent } from './shared/components/user-layout/user-layout.component';

const routes: Routes = [
  {
    path: '',
    component: UserLayoutComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'browse-restaurants', component: BrowseRestaurantsComponent },
      { path: 'restaurants/:id/menu', component: ViewMenuComponent },
      { path: 'view-cart', component: ViewCartComponent },
      { path: 'order-confirmation/:restaurantId', component: OrderConfirmationComponent }, // New route
      { path: 'view-orders', component: ViewOrdersComponent },
      { path: 'profile', component: UpdateProfileComponent },
      { path: 'contact-support', component: ContactSupportComponent, canActivate: [AuthGuard], data: { role: 'customer' } },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }