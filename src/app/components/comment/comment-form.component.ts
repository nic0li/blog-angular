import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnChanges,Output, signal, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CommentRequest } from '../../models/comment-request';
import { CommentResponse } from '../../models/comment-response';
import { CommentService } from '../../services/comment.service';
import { PostService } from '../../services/post.service';
import { AlertService } from '../../shared/services/alert.service';

@Component({
  selector: 'app-comment-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './comment-form.component.html',
  styleUrl: './comment-form.component.css',
})
export class CommentFormComponent implements OnChanges {

  private readonly commentService = inject(CommentService);
  private readonly postService = inject(PostService);
  private readonly alertService = inject(AlertService);

  @Input({ required: true })
  postId!: number;

  @Input()
  comment: CommentResponse | null = null;

  @Output()
  saved = new EventEmitter<void>();

  @Output()
  cancelled = new EventEmitter<void>();

  saving = signal(false);

  content = signal('');

  get editing(): boolean {
    return this.comment !== null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['comment']) {
      if (this.comment) {
        this.content.set(this.comment.content);
      } else {
        this.clearForm();
      }
    }
  }

  save(): void {
    if (!this.content().trim()) {
      this.alertService.warning('Comment is required.');
      return;
    }
    this.saving.set(true);
    if (this.editing) {
      const request: CommentRequest = {
        content: this.content().trim()
      };
      this.commentService.update(this.comment!.id, request).subscribe({
        next: () => {
          this.saving.set(false);
          this.alertService.success('Comment updated successfully.');
          this.saved.emit();
        },
        error: (error) => {
          this.saving.set(false);
          this.alertService.showHttpError(error);
        }
      });
    } else {
      const request: CommentRequest = {
        content: this.content().trim()
      };
      this.postService.createComment(this.postId, request).subscribe({
        next: () => {
          this.saving.set(false);
          this.alertService.success('Comment created successfully.');
          this.clearForm();
          this.saved.emit();
        },
        error: (error) => {
          this.saving.set(false);
          this.alertService.showHttpError(error);
        }
      });
    }
  }

  cancel(): void {
    this.clearForm();
    this.cancelled.emit();
  }

  private clearForm(): void {
    this.content.set('');
  }

}
