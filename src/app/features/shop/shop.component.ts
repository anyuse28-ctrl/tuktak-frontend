import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { StockService } from '../../core/services/stock.service';
import { Product } from '../../core/models/product.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="bg-light py-5 section-animate">
      <div class="container">
        <nav aria-label="breadcrumb">
          <ol class="breadcrumb">
            <li class="breadcrumb-item"><a routerLink="/">Home</a></li>
            <li class="breadcrumb-item active">Shop</li>
          </ol>
        </nav>
        <h1 class="display-4 fw-bold">Exquisite Store</h1>
      </div>
    </div>

    <div class="container py-5 section-animate delay-1">
      <div class="row">
        <!-- Sidebar -->
        <div class="col-lg-3">
          <div class="card border-0 shadow-sm p-4 sticky-top" style="top: 100px;">

            <!-- ✅ Search Box -->
            <h5 class="fw-bold mb-3">Search</h5>
            <div class="input-group mb-4">
              <span class="input-group-text bg-white border-end-0">
                <i class="bi bi-search text-muted"></i>
              </span>
              <input type="text" class="form-control border-start-0"
                     placeholder="Search products..."
                     [(ngModel)]="searchQuery"
                     (ngModelChange)="onSearch($event)">
            </div>

            <h5 class="fw-bold mb-4">Categories</h5>
            <div class="list-group list-group-flush">
              <button 
                (click)="setCategory('All')" 
                class="list-group-item list-group-item-action border-0 px-0 d-flex justify-content-between align-items-center"
                [class.text-warning]="selectedCategory() === 'All'">
                All Collections
              </button>
              @for (cat of categoryService.getCategories()(); track cat.id) {
                <button 
                  (click)="setCategory(cat.name)" 
                  class="list-group-item list-group-item-action border-0 px-0 d-flex justify-content-between align-items-center"
                  [class.text-warning]="selectedCategory() === cat.name">
                  {{ cat.name }}
                </button>
              }
            </div>
          </div>
        </div>

        <!-- Product Grid -->
        <div class="col-lg-9 mt-4 mt-lg-0">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <p class="mb-0 text-muted">Showing <strong>{{ filteredProducts().length }}</strong> products
              @if (searchQuery) {
                for "<strong>{{ searchQuery }}</strong>"
              }
            </p>
            <select class="form-select form-select-sm w-auto" (change)="sortProducts($any($event.target).value)">
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          <div class="row g-4">
            @for (prod of sortedProducts(); track prod.id) {
              <div class="col-md-4">
                <div class="card h-100 shadow-sm border-0 product-card">
                  <a [routerLink]="['/product', prod.id]" class="text-decoration-none text-dark">
                    <div class="position-relative">
                      <img [src]="prod.imageUrl" 
                           class="card-img-top product-img product-tile-img" 
                           [alt]="prod.name" 
                           style="height: 250px; object-fit: cover;" 
                           [class.opacity-50]="getProductStock(prod.id!) === 0">
                      @if (getProductStock(prod.id!) === 0) {
                        <div class="position-absolute top-50 start-50 translate-middle w-100 text-center">
                          <span class="badge bg-danger px-3 py-2 rounded-pill fs-6 shadow">OUT OF STOCK</span>
                        </div>
                      }
                    </div>
                    <div class="card-body p-4">
                      <div class="d-flex justify-content-between align-items-start mb-1">
                        <p class="text-muted small text-uppercase mb-0">{{ prod.categoryName }}</p>
                        @if (getProductStock(prod.id!) > 0 && 
                             getProductStock(prod.id!) < 10) {
                          <span class="badge bg-warning text-dark x-small">
                             {{ getProductStock(prod.id!) < 5 ? 'Low Stock!' : 'Limited' }}
                          </span>
                        }
                      </div>
                      <h6 class="card-title fw-bold">{{ prod.name }}</h6>
@if (prod.discountPercent && prod.discountPercent > 0) {
  <div class="d-flex align-items-center gap-2 flex-wrap">
    <p class="text-warning fw-bold fs-5 mb-0">
      ৳ {{ prod.price * (1 - prod.discountPercent / 100) | number:'1.0-0' }}
    </p>
    <p class="text-muted text-decoration-line-through mb-0 small">
      ৳ {{ prod.price | number:'1.0-0' }}
    </p>
  </div>
  <span class="badge bg-danger mt-1">
    Save ৳ {{ prod.price * prod.discountPercent / 100 | number:'1.0-0' }} ({{ prod.discountPercent }}% off)
  </span>
} @else {
  <p class="text-warning fw-bold fs-5 mb-0">৳ {{ prod.price | number:'1.0-0' }}</p>
}
                    </div>
                  </a>
                </div>
              </div>
            } @empty {
              <div class="col-12 text-center py-5">
                <i class="bi bi-search fs-1 text-muted mb-3"></i>
                <h5>No products found.</h5>
                <button (click)="resetFilters()" class="btn btn-warning mt-3">Reset Filter</button>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-card {
      border-radius: 18px;
      overflow: hidden;
      transform: translateY(0);
      transition: transform 0.35s ease, box-shadow 0.35s ease;
      animation: tileFade 0.55s ease both;
    }

    .product-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 18px 30px rgba(32, 35, 42, 0.14) !important;
    }

    .product-tile-img {
      transition: transform 0.55s ease, filter 0.45s ease;
    }

    .product-card:hover .product-tile-img {
      transform: scale(1.08);
      filter: saturate(1.08);
    }

    @keyframes tileFade {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class ShopComponent {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  stockService = inject(StockService);
  route = inject(ActivatedRoute);

  selectedCategory = signal<string>('All');
  sortCriteria = signal<string>('newest');
  searchQuery = '';
  searchSignal = signal<string>('');

  getProductStock(productId: number): number {
    return this.stockService.getStocks()().find(s => s.productId === productId)?.quantityAvailable || 0;
  }

  filteredProducts = computed(() => {
    const products = this.productService.getProducts()();
    const cat = this.selectedCategory();
    const search = this.searchSignal().toLowerCase();

    return products.filter(p => {
      const matchesCategory = cat === 'All' || p.categoryName === cat;
      const matchesSearch = !search ||
        p.name.toLowerCase().includes(search) ||
        p.description?.toLowerCase().includes(search) ||
        p.categoryName?.toLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });
  });

  sortedProducts = computed(() => {
    const products = [...this.filteredProducts()];
    const criteria = this.sortCriteria();
    if (criteria === 'price-low') {
      return products.sort((a, b) => a.price - b.price);
    } else if (criteria === 'price-high') {
      return products.sort((a, b) => b.price - a.price);
    }
    return products.reverse();
  });

  constructor() {
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        this.selectedCategory.set(params['category']);
      }
      // ✅ Read search from home page
      if (params['search']) {
        this.searchQuery = params['search'];
        this.searchSignal.set(params['search']);
      }
    });
  }

  setCategory(cat: string) {
    this.selectedCategory.set(cat);
    this.searchQuery = '';
    this.searchSignal.set('');
  }

  onSearch(query: string) {
    this.searchSignal.set(query);
    this.selectedCategory.set('All');
  }

  sortProducts(criteria: string) {
    this.sortCriteria.set(criteria);
  }

  resetFilters() {
    this.selectedCategory.set('All');
    this.searchQuery = '';
    this.searchSignal.set('');
  }
}