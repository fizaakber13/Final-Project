import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  templateUrl: './skeleton.component.html',
  styleUrls: ['./skeleton.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class SkeletonComponent {
  @Input() width: string = '100%';
  @Input() height: string = '1em';
}