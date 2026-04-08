import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { StockService } from '../../../core/services/stock.service';
import { Product } from '../../../core/models/product.model';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid py-4 px-lg-5">
      <div class="d-flex justify-content-between align-items-center mb-5">
        <h2 class="fw-bold">Product Management</h2>
        <button class="btn btn-dark rounded-pill px-4" (click)="openModal()">
          <i class="bi bi-plus-lg me-2"></i>New Product
        </button>
      </div>

      <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="bg-light p-3">
              <tr>
                <th class="ps-4">Image</th>
                <th>SKU</th>
                <th>Product Information</th>
                <th>Category</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Stock</th>
                <th>Featured</th>
                <th class="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (prod of productService.getProducts()(); track prod.id) {
                <tr>
                  <td class="ps-4">
                    <img [src]="prod.imageUrl" class="rounded shadow-sm"
                         style="width: 50px; height: 50px; object-fit: cover;">
                  </td>
                  <td><code class="small text-primary fw-bold">{{ prod.sku }}</code></td>
                  <td>
                    <div class="fw-bold">{{ prod.name }}</div>
                    <div class="text-muted small text-truncate" style="max-width: 250px;">{{ prod.description }}</div>
                  </td>
                  <td><span class="badge border text-dark fw-normal">{{ prod.categoryName }}</span></td>
                  <td class="fw-bold">৳ {{ prod.price | number:'1.0-0' }}</td>
                  <td>
                    @if (prod.discountPercent && prod.discountPercent > 0) {
                      <span class="badge bg-danger">{{ prod.discountPercent }}% OFF</span>
                    } @else {
                      <span class="text-muted small">No discount</span>
                    }
                  </td>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                       {{ getProductStock(prod.id!) }}
                       @if (getProductStock(prod.id!) === 0) {
                         <span class="badge bg-danger rounded-pill">Out of Stock</span>
                       } @else if (getProductStock(prod.id!) < 5) {
                         <span class="badge bg-danger rounded-pill">Low Stock</span>
                       } @else if (getProductStock(prod.id!) < 10) {
                         <span class="badge bg-warning text-dark rounded-pill">Low Stock</span>
                       }
                    </div>
                  </td>
                  <td>
                    @if(prod.featured) {
                      <i class="bi bi-star-fill text-warning"></i>
                    } @else {
                      <i class="bi bi-star text-muted"></i>
                    }
                  </td>
                  <td class="text-end pe-4">
                    <button class="btn btn-sm btn-outline-primary me-2 rounded-pill px-3"
                            (click)="editProduct(prod)">Edit</button>
                    <button class="btn btn-sm btn-outline-danger rounded-pill px-3"
                            (click)="deleteProduct(prod.id!)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center animate-fade-in" style="z-index: 1050;">
        <div class="bg-white rounded-4 p-4 shadow-lg w-100 mx-3 animate-slide-up"
             style="max-width: 600px; max-height: 90vh; overflow-y: auto;">

          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="fw-bold mb-0">{{ isEditing() ? 'Edit Product' : 'Add New Product' }}</h4>
            <button class="btn-close" (click)="showModal.set(false)"></button>
          </div>

          @if (errorMessage()) {
            <div class="alert alert-danger py-2 mb-3 small d-flex align-items-center">
              <i class="bi bi-exclamation-circle me-2"></i> {{ errorMessage() }}
            </div>
          }

          <form (submit)="saveProduct()">
            <div class="row g-3">

              <div class="col-md-4">
                <label class="form-label small fw-bold">SKU</label>
                <input type="text" class="form-control rounded-3"
                       [(ngModel)]="currentProd().sku" name="sku" required placeholder="e.g. PRL-001">
              </div>

              <div class="col-md-8">
                <label class="form-label small fw-bold">Name</label>
                <input type="text" class="form-control rounded-3"
                       [(ngModel)]="currentProd().name" name="name" required>
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-bold">Price (৳)</label>
                <input type="number" class="form-control rounded-3"
                       [(ngModel)]="currentProd().price" name="price" required min="0">
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-bold">Category</label>
                <select class="form-select rounded-3"
                        [(ngModel)]="currentProd().categoryId" name="categoryId" required>
                  @for (cat of categoryService.getCategories()(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>

              <!-- ✅ FIXED: Discount field moved to full width row — always visible -->
              <div class="col-12">
                <label class="form-label small fw-bold">
                  Discount % <span class="text-muted fw-normal">(0 = no discount)</span>
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light rounded-start-3">
                    <i class="bi bi-tag-fill text-danger"></i>
                  </span>
                  <input type="number" class="form-control"
                         [(ngModel)]="currentProd().discountPercent"
                         name="discountPercent" min="0" max="100" placeholder="e.g. 10">
                  <span class="input-group-text rounded-end-3">%</span>
                </div>
                @if (currentProd().discountPercent && currentProd().discountPercent! > 0) {
                  <div class="alert alert-success py-2 mt-2 small mb-0">
                    <i class="bi bi-check-circle-fill me-1"></i>
                    Discounted price will be:
                    <strong>৳ {{ currentProd().price! * (1 - currentProd().discountPercent! / 100) | number:'1.0-0' }}</strong>
                    (saving {{ currentProd().discountPercent }}%)
                  </div>
                }
              </div>

              <div class="col-12">
                <label class="form-label small fw-bold">Product Image</label>
                <div class="d-flex gap-3 align-items-center">
                  <div class="position-relative" style="width: 80px; height: 80px;">
                    <img [src]="currentProd().imageUrl" class="rounded-3 border shadow-sm w-100 h-100"
                         style="object-fit: cover;">
                    <label for="prodImgUpload"
                           class="position-absolute bottom-0 end-0 bg-dark text-white rounded-circle d-flex align-items-center justify-content-center"
                           style="width: 24px; height: 24px; cursor: pointer; border: 2px solid white;">
                      <i class="bi bi-camera-fill small"></i>
                    </label>
                  </div>
                  <div class="flex-grow-1">
                    <input type="file" id="prodImgUpload" class="d-none"
                           (change)="onFileSelected($event)" accept="image/*">
                    <input type="text" class="form-control form-control-sm mb-1 rounded-3"
                           [(ngModel)]="currentProd().imageUrl" name="imageUrl"
                           placeholder="Or paste image URL">
                    <div class="text-muted small">Recommended: Square image, max 2MB</div>
                  </div>
                </div>
              </div>

              <div class="col-12">
                <label class="form-label small fw-bold">Description</label>
                <textarea class="form-control rounded-3"
                          [(ngModel)]="currentProd().description"
                          name="description" rows="3" required></textarea>
              </div>

              <div class="col-12">
                <div class="form-check form-switch mt-2">
                  <input class="form-check-input" type="checkbox"
                         [(ngModel)]="currentProd().featured" name="featured" id="featCheck">
                  <label class="form-check-label small" for="featCheck">
                    Featured product on home page
                  </label>
                </div>
              </div>

            </div>

            <div class="d-flex justify-content-end gap-2 mt-4">
              <button type="button" class="btn btn-light rounded-pill px-4"
                      (click)="showModal.set(false)">Cancel</button>
              <button type="submit" class="btn btn-dark rounded-pill px-4 shadow-sm">
                {{ isEditing() ? 'Update Product' : 'Create Product' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .animate-fade-in { animation: fadeIn 0.2s ease-out; }
    .animate-slide-up { animation: slideUp 0.3s ease-out; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  `]
})
export class ProductListComponent {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  stockService = inject(StockService);

  showModal = signal(false);
  isEditing = signal(false);
  errorMessage = signal<string | null>(null);

  currentProd = signal<Partial<Product>>({
    sku: '', name: '', price: 0, categoryId: 0,
    imageUrl: 'https://images.unsplash.com/photo-1543854521-a265c2ba5539?auto=format&fit=crop&w=800&q=80',
    description: '', featured: false, active: true,
    discountPercent: 0
  });

  getProductStock(productId: number): number {
    return this.stockService.getStocks()().find(s => s.productId === productId)?.quantityAvailable || 0;
  }

  openModal() {
    this.isEditing.set(false);
    this.errorMessage.set(null);
    this.currentProd.set({
      sku: '', name: '', price: 0,
      categoryId: this.categoryService.getCategories()().length > 0
        ? (this.categoryService.getCategories()()[0].id || 0) : 0,
      imageUrl: 'https://images.unsplash.com/photo-1543854521-a265c2ba5539?auto=format&fit=crop&w=800&q=80',
      description: '', featured: false, active: true,
      discountPercent: 0
    });
    this.showModal.set(true);
  }

  editProduct(prod: Product) {
    this.isEditing.set(true);
    this.errorMessage.set(null);
    this.currentProd.set({ ...prod });
    this.showModal.set(true);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        this.errorMessage.set('Image size should be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        this.currentProd.update(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  }

  saveProduct() {
    this.errorMessage.set(null);
    const obs = this.isEditing()
      ? this.productService.updateProduct(this.currentProd() as Product)
      : this.productService.addProduct(this.currentProd() as Product);

    obs.subscribe({
      next: () => { this.showModal.set(false); },
      error: (err) => { this.errorMessage.set(err.error?.message || 'Failed to save product'); }
    });
  }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete product')
      });
    }
  }
}