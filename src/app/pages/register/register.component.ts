import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { UserCreateRequest } from '../../models/user-create-request';
import { AuthenticationService } from '../../services/authentication.service';
import { AlertService } from '../../shared/services/alert.service';

@Component({
  selector: 'app-register.component',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {

  private readonly router = inject(Router);
  private readonly authenticationService = inject(AuthenticationService);
  private readonly alertService = inject(AlertService);

  request: UserCreateRequest = {
    email: '',
    password: '',
    name: ''
  };
  confirmPassword = '';

  register(): void {
    if (this.request.password !== this.confirmPassword) {
      this.alertService.warning('Passwords do not match.');
      return;
    }

    this.authenticationService.register(this.request).subscribe({
      next: () => {
        this.alertService.success('Registration successful.');
        this.router.navigate(['/login']);
      },
      error: (error: HttpErrorResponse) => {
        const messages = this.getErrorMessages(error);
        this.alertService.error(messages);
      }
    });
  }

  private getErrorMessages(error: HttpErrorResponse): string[] {
    const body = error.error;

    if (body?.errors) {
      return Object.values(body.errors).flat() as string[];
    }

    if (body?.message) {
      return [body.message];
    }

    return ['Registration failed.'];
  }

}
