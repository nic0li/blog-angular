import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthenticationRequest } from '../../models/authentication-request';
import { AuthenticationService } from '../../services/authentication.service';
import { AlertService } from '../../shared/services/alert.service';

@Component({
  selector: 'app-login.component',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {

  private readonly router = inject(Router);
  private readonly authenticationService = inject(AuthenticationService);
  private readonly alertService = inject(AlertService);

  request: AuthenticationRequest = {
    login: '',
    password: ''
  }

  login(): void {
    this.authenticationService.login(this.request).subscribe({
      next: response => {
        this.authenticationService.saveSession(response);
        this.router.navigate(['/home']);
      },
      error: error => this.alertService.showHttpError(error)
    });
  }

}
