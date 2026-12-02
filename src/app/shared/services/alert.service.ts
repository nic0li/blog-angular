import { HttpErrorResponse } from '@angular/common/http';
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

  showHttpError(error: HttpErrorResponse): void {
    const body = error.error;

    if (body?.errors) {
      const messages = Object.values(body.errors).flat() as string[];
      this.error(messages);
      return;
    }

    if (body?.message) {
      this.error(body.message);
      return;
    }

    this.error('An unexpected error occurred.');
  }

  close(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = undefined;
    }

    this.alertSubject.next(null);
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

}
