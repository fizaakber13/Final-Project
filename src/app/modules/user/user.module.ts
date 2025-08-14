import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms'; // Import ReactiveFormsModule
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { UserRoutingModule } from './user-routing.module';
import { BrowseRestaurantsComponent } from './features/browse-restaurants/browse-restaurants.component';
import { ViewCartComponent } from './features/view-cart/view-cart.component';
import { ViewOrdersComponent } from './features/view-orders/view-orders.component';
import { UpdateProfileComponent } from './features/update-profile/update-profile.component';
import { ContactSupportComponent } from './features/contact-support/contact-support.component';
import { ViewMenuComponent } from './features/view-menu/view-menu.component';
import { ButtonComponent } from '../../common/components/button/button.component';
import { UserSharedModule } from './shared/user-shared.module';
import { InfoDialogComponent } from '../../common/components/info-dialog/info-dialog.component';

@NgModule({
  declarations: [
    DashboardComponent,
    BrowseRestaurantsComponent,
    ViewCartComponent,
    ViewOrdersComponent,
    UpdateProfileComponent,
    ContactSupportComponent,
    ViewMenuComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule, // Add ReactiveFormsModule here
    UserRoutingModule,
    ButtonComponent,
    UserSharedModule,
    InfoDialogComponent
  ]
})
export class UserModule { }