import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app'; // Non-standalone AppComponent
import { ButtonComponent } from './common/components/button/button.component';
import { ConfirmationDialogComponent } from './common/components/confirmation-dialog/confirmation-dialog.component';

import { AccessDeniedInterceptor } from './common/interceptors/access-denied.interceptor';
import { AuthInterceptor } from './common/interceptors/auth.interceptor';
import { AuthGuard } from './common/guards/auth.guard';
import { UserService } from './common/services/user.service';

@NgModule({
  declarations: [
    App 
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    RouterModule,
    ButtonComponent, // Assuming ButtonComponent is standalone
    ConfirmationDialogComponent
  ],
  providers: [
    AuthGuard,
    UserService,
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: AccessDeniedInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
  bootstrap: [App]
})
export class AppModule {}