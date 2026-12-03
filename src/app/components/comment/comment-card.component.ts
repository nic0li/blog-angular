import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';

import { CommentResponse } from '../../models/comment-response';
import { AuthorizationService } from '../../services/authorization.service';
import { CommentService } from '../../services/comment.service';
import { CommentFormComponent } from './comment-form.component';
import { AlertService } from '../../shared/services/alert.service';
import { ConfirmDialogComponent } from '../../layout/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-comment-card',
  imports: [CommonModule, DatePipe, CommentFormComponent, ConfirmDialogComponent],
  templateUrl: './comment-card.component.html',
  styleUrl: './comment-card.component.css',
})
export class CommentCardComponent {

  private readonly authorizationService = inject(AuthorizationService);
  private readonly commentService = inject(CommentService);
  private readonly alertService = inject(AlertService);

  @Input({ required: true })
  comment!: CommentResponse;

  @Input({ required: true })
  postId!: number;

  @Output()
  updated = new EventEmitter<void>();

  @Output()
  deleted = new EventEmitter<void>();

  editing = signal(false);

  showDeleteDialog = false;

  get canEdit(): boolean {
    return this.authorizationService.canEdit(this.comment.user.id);
  }

  get canDelete(): boolean {
    return this.authorizationService.canDelete(this.comment.user.id);
  }

  edit(): void {
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }

  commentSaved(): void {
    this.editing.set(false);
    this.updated.emit();
  }

  confirmDelete(): void {
    this.showDeleteDialog = true;
  }

  delete(): void {
    this.commentService.delete(this.comment.id).subscribe({
      next: () => {
        this.alertService.success('Comment deleted successfully.');
        this.showDeleteDialog = false;
        this.deleted.emit();
      },
      error: error => this.alertService.showHttpError(error)
    });
  }

  closeDeleteDialog(): void {
    this.showDeleteDialog = false;
  } 

}
