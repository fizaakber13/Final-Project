import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfirmationDialogService {
  private subject = new Subject<boolean>();
  private messageSubject = new Subject<string>();
  private showSubject = new Subject<boolean>();

  constructor() { }

  confirm(message: string): Observable<boolean> {
    this.messageSubject.next(message);
    this.showSubject.next(true);
    return this.subject.asObservable();
  }

  setMessage(message: string): void {
    this.messageSubject.next(message);
  }

  setShow(show: boolean): void {
    this.showSubject.next(show);
  }

  onConfirm(result: boolean): void {
    this.subject.next(result);
    this.showSubject.next(false); // Hide the dialog after confirmation
  }

  getMessage(): Observable<string> {
    return this.messageSubject.asObservable();
  }

  getShow(): Observable<boolean> {
    return this.showSubject.asObservable();
  }
}
