import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { ProductService } from '../../../core/services/product.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid py-4 px-lg-5">
      <div class="d-flex justify-content-between align-items-center mb-5">
        <h2 class="fw-bold">Category Management</h2>
        <button class="btn btn-dark rounded-pill px-4" (click)="openModal()">
          <i class="bi bi-plus-lg me-2"></i>New Category
        </button>
      </div>

      <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="bg-light p-3">
              <tr>
                <th class="ps-4">ID</th>
                <th>Image</th>
                <th>Name</th>
                <th>Description</th>
                <th>Products</th>
                <th class="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (cat of categoryService.getCategories()(); track cat.id) {
                <tr>
                  <td class="ps-4">{{ cat.id }}</td>
                  <td>
                    <img [src]="cat.imageUrl" class="rounded shadow-sm"
                         style="width: 50px; height: 50px; object-fit: cover;"
                         onerror="this.src='https://via.placeholder.com/50'">
                  </td>
                  <td><span class="fw-bold">{{ cat.name }}</span></td>
                  <td>{{ cat.description }}</td>
                  <td><span class="badge bg-light text-dark">{{ cat.productCount || 0 }}</span></td>
                  <td class="text-end pe-4">
                    <button class="btn btn-sm btn-outline-primary me-2 rounded-pill px-3" (click)="editCategory(cat)">Edit</button>
                    <button class="btn btn-sm btn-outline-danger rounded-pill px-3" (click)="confirmDelete(cat)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Implementation -->
    @if (showModal()) {
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center z-3" style="z-index: 1050;">
        <div class="bg-white rounded-4 p-4 shadow-lg w-100 mx-3" style="max-width: 500px;">
          <h4 class="fw-bold mb-4">{{ isEditing() ? 'Edit Category' : 'Add New Category' }}</h4>

          @if (errorMessage()) {
            <div class="alert alert-danger mb-3 py-2 small">{{ errorMessage() }}</div>
          }

          <form (submit)="saveCategory()">
            <div class="mb-3">
              <label class="form-label small fw-bold">Name</label>
              <input type="text" class="form-control" [(ngModel)]="currentCat().name" name="name" required>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-bold">Description</label>
              <textarea class="form-control" [(ngModel)]="currentCat().description" name="description" rows="3"></textarea>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-bold">Category Image</label>
              <div class="d-flex gap-3 align-items-center">
                <img [src]="currentCat().imageUrl" class="rounded-3 border shadow-sm"
                     style="width: 70px; height: 70px; object-fit: cover;"
                     onerror="this.src='https://via.placeholder.com/70'">
                <div class="flex-grow-1">
                  <input type="text" class="form-control form-control-sm rounded-3"
                         [(ngModel)]="currentCat().imageUrl" name="imageUrl"
                         placeholder="Paste image URL here">
                  <div class="text-muted small mt-1">Paste a URL to preview the image</div>
                </div>
              </div>
            </div>
            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light rounded-pill px-4" (click)="showModal.set(false)">Cancel</button>
              <button type="submit" class="btn btn-dark rounded-pill px-4">
                {{ isEditing() ? 'Update Category' : 'Create Category' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Delete Confirmation Modal -->
    @if (showDeleteConfirm()) {
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center z-3" style="z-index: 1060;">
        <div class="bg-white rounded-4 p-4 shadow-lg w-100 mx-3" style="max-width: 450px;">
          <h4 class="fw-bold mb-3">Confirm Deletion</h4>

          @if (deleteError()) {
            <div class="alert alert-warning mb-3 py-2 small">{{ deleteError() }}</div>
          } @else {
            <p>Are you sure you want to delete category "<strong>{{ categoryToDelete()?.name }}</strong>"?</p>
          }

          <div class="d-flex justify-content-end gap-2 mt-4">
            <button type="button" class="btn btn-light rounded-pill px-4" (click)="showDeleteConfirm.set(false)">Cancel</button>
            @if (!deleteError()) {
              <button type="button" class="btn btn-danger rounded-pill px-4" (click)="deleteCategory()">Delete Forever</button>
            }
          </div>
        </div>
      </div>
    }
  `
})
export class CategoryManagementComponent {
  categoryService = inject(CategoryService);
  productService = inject(ProductService);

  showModal = signal(false);
  isEditing = signal(false);
  errorMessage = signal<string | null>(null);

  showDeleteConfirm = signal(false);
  categoryToDelete = signal<Category | null>(null);
  deleteError = signal<string | null>(null);

  currentCat = signal<Partial<Category>>({
    name: '',
    description: '',
    imageUrl: ''
  });

  openModal() {
    this.isEditing.set(false);
    this.errorMessage.set(null);
    this.currentCat.set({ name: '', description: '', imageUrl: '' });
    this.showModal.set(true);
  }

  editCategory(cat: Category) {
    this.isEditing.set(true);
    this.errorMessage.set(null);
    this.currentCat.set({ ...cat });
    this.showModal.set(true);
  }

  saveCategory() {
    this.errorMessage.set(null);
    const obs = this.isEditing()
      ? this.categoryService.updateCategory(this.currentCat() as Category)
      : this.categoryService.addCategory(this.currentCat() as Category);

    obs.subscribe({
      next: () => {
        this.showModal.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to save category');
      }
    });
  }

  confirmDelete(cat: Category) {
    this.categoryToDelete.set(cat);
    this.deleteError.set(null);

    if (cat.productCount && cat.productCount > 0) {
      this.deleteError.set(`Cannot delete category "${cat.name}" because it contains ${cat.productCount} products.`);
    }

    this.showDeleteConfirm.set(true);
  }

  deleteCategory() {
    if (this.categoryToDelete()?.id) {
      this.categoryService.deleteCategory(this.categoryToDelete()!.id!).subscribe({
        next: () => {
          this.showDeleteConfirm.set(false);
        },
        error: (err) => {
          this.deleteError.set(err.error?.message || 'Failed to delete category');
        }
      });
    }
  }
}