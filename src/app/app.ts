import { Component } from '@angular/core';
import { ConfirmationDialogService } from './common/services/confirmation-dialog.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  standalone:false
})
export class App {
  title = 'FoodDeliveryFrontend';

  constructor(public confirmationDialogService: ConfirmationDialogService) { }
}