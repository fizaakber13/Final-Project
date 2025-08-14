import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-info-dialog',
  templateUrl: './info-dialog.component.html',
  styleUrls: ['./info-dialog.component.css'],
  standalone: true,
})
export class InfoDialogComponent {
  @Input() title!: string;
  @Input() message!: string;
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }
}