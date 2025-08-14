import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthRoutingModule } from './auth-routing.module';
import { LoginComponent } from './features/login/login.component';
import { RegisterComponent } from './features/register/register.component';
import { AuthLayoutComponent } from './shared/components/auth-layout/auth-layout.component';
import { AuthService } from '../../common/services/auth.service';
import { InputLayoutComponent } from '../../common/components/input-layout/input-layout.component';
import { InfoDialogComponent } from '../../common/components/info-dialog/info-dialog.component';
import { ButtonComponent } from '../../common/components/button/button.component';

@NgModule({
  declarations: [
    LoginComponent,
    RegisterComponent,
    AuthLayoutComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    AuthRoutingModule,
    InputLayoutComponent,
    InfoDialogComponent,
    ButtonComponent
  ],
  providers: [
    AuthService
  ]
})
export class AuthModule { }
