import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface InfoDialogData {
  title: string;
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class InfoDialogService {
  private dialogSubject = new Subject<InfoDialogData>();
  dialogData$ = this.dialogSubject.asObservable();

  constructor() { }

  show(title: string, message: string, duration?: number): void {
    this.dialogSubject.next({ title, message, duration });
  }
}
