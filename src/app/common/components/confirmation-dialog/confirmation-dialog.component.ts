import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-confirmation-dialog',
  templateUrl: './confirmation-dialog.component.html',
  styleUrls: ['./confirmation-dialog.component.css'],
  standalone: true,
  imports: [CommonModule, ButtonComponent]
})
export class ConfirmationDialogComponent {
  @Input() message: string = 'Are you sure?';
  @Input() show: boolean = false;
  @Output() confirmed = new EventEmitter<boolean>();

  onConfirm(choice: boolean): void {
    this.confirmed.emit(choice);
    this.show = false; // Hide dialog after choice
  }
}
