import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges, signal, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CategoryResponse } from '../../models/category-response';
import { PostResponse } from '../../models/post-response';
import { CategoryService } from '../../services/category.service';
import { PostService } from '../../services/post.service';
import { HomeTab } from '../../shared/enums/home-tab.enum';
import { PostCardComponent } from './post-card.component';
import { PostFormComponent } from './post-form.component';
import { AuthenticatedUserService } from '../../services/authenticated-user.service';
import { AlertService } from '../../shared/services/alert.service';
import { ConfirmDialogComponent } from '../../layout/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-post-list',
  imports: [CommonModule, FormsModule, PostCardComponent, PostFormComponent, ConfirmDialogComponent],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.css',
})
export class PostListComponent implements OnChanges {

  private readonly postService = inject(PostService);
  private readonly authenticatedUserService = inject(AuthenticatedUserService);
  private readonly categoryService = inject(CategoryService);
  private readonly alertService = inject(AlertService);

  @Input({ required: true })
  mode!: HomeTab;

  posts = signal<PostResponse[]>([]);
  categories = signal<CategoryResponse[]>([]);
  selectedCategory = signal<string>('');
  HomeTab = HomeTab;

  showForm = signal(false);
  editingPost = signal<PostResponse | null>(null);

  showDeleteDialog = signal(false);
  selectedPostId = signal<number | null>(null);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mode']) {
      this.load();
    }
  }

  searchByCategory(): void {
    if (!this.selectedCategory()) {
      this.posts.set([]);
      return;
    }
    this.postService.findAll({
      title: '',
      category: this.selectedCategory()
    }).subscribe({
      next: response => this.posts.set(response),
      error: error => this.alertService.showHttpError(error)
    });
  }

  createPost(): void {
    this.editingPost.set(null);
    this.showForm.set(true);
  }

  editPost(post: PostResponse): void {
    this.editingPost.set(post);
    this.showForm.set(true);
  }

  confirmDeletePost(id: number): void {
    this.selectedPostId.set(id);
    this.showDeleteDialog.set(true);
  }

  deletePost(): void {
    const id = this.selectedPostId();

    if (id === null) {
      return;
    }

    this.postService.delete(id).subscribe({
      next: () => {
        this.alertService.success('Post deleted successfully.');
        this.closeDeleteDialog();
        this.load();
      },
      error: error => this.alertService.showHttpError(error)
    });
  }

  closeDeleteDialog(): void {
    this.showDeleteDialog.set(false);
    this.selectedPostId.set(null);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  postSaved(): void {
    this.closeForm();
    this.load();
  }

  private load(): void {
    switch (this.mode) {
      case HomeTab.ALL:
        this.loadAllPosts();
        break;
      case HomeTab.MINE:
        this.loadAuthenticatedUserPosts();
        break;
      case HomeTab.CATEGORY:
        this.loadAllByCategory();
        break;
    }
  }

  private loadAllPosts(): void {
    this.postService.findAll().subscribe({
      next: response => this.posts.set(response),
      error: error => this.alertService.showHttpError(error)
    });
  }

  private loadAuthenticatedUserPosts(): void {
    this.authenticatedUserService.findAllPosts().subscribe({
      next: response => this.posts.set(response),
      error: error => this.alertService.showHttpError(error)
    });
  }

  private loadAllByCategory(): void {
    this.loadAllCategories();
    if (this.selectedCategory()) {
      this.searchByCategory();
    } else {
      this.posts.set([]);
    }
  }

  private loadAllCategories(): void {
    this.categoryService.findAll().subscribe({
      next: response => this.categories.set(response),
      error: error => this.alertService.showHttpError(error)
    });
  }

}
