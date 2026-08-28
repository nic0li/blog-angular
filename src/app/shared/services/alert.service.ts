import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AlertType =
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

export interface Alert {
  type: AlertType;
  messages: string[];
}  

@Injectable({
  providedIn: 'root',
})
export class AlertService {

  private readonly alertSubject =
    new BehaviorSubject<Alert | null>(null);

  readonly alert$ = this.alertSubject.asObservable();

  private timeoutId?: ReturnType<typeof setTimeout>;

success(message: string): void {
  this.show('success', [message]);
}

error(message: string | string[]): void {
  this.show('error', Array.isArray(message) ? message : [message]);
}

warning(message: string): void {
  this.show('warning', [message]);
}

info(message: string): void {
  this.show('info', [message]);
}

private show(type: AlertType, messages: string[]): void {
  if (this.timeoutId) {
    clearTimeout(this.timeoutId);
  }

  this.alertSubject.next({
    type,
    messages,
  });

  this.timeoutId = setTimeout(() => {
    this.close();
  }, 5000);
}

close(): void {
  if (this.timeoutId) {
    clearTimeout(this.timeoutId);
    this.timeoutId = undefined;
  }

  this.alertSubject.next(null);
}

}
