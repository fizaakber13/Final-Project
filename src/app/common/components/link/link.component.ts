
import { Component, Input } from '@angular/core';

import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-link',
  templateUrl: './link.component.html',
  styleUrls: ['./link.component.css'],
  standalone: true,
  imports: [RouterModule]
})
export class LinkComponent {
  @Input() href: string = '';
  @Input() text: string = '';
}
