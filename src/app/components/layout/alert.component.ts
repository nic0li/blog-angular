import { Component, inject } from '@angular/core';
import { AlertService } from '../../shared/services/alert.service';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-alert',
  imports: [AsyncPipe],
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.css',
})
export class AlertComponent {

  protected readonly alertService = inject(AlertService);

}
