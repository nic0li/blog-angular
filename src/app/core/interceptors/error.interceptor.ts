import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { AlertService } from '../../shared/services/alert.service';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {

  const alertService = inject(AlertService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      const message = getErrorMessage(error);

      alertService.error(message);

      return throwError(() => error);
    })
  );
};

function getErrorMessage(error: HttpErrorResponse): string {
  return error.error?.message
    ?? 'Ocorreu um erro. Tente novamente.';
};
