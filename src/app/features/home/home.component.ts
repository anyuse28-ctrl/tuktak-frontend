import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { SiteSettingsService } from '../../core/services/site-settings.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <!-- Hero Carousel -->
    <div id="heroCarousel" class="carousel slide" data-bs-ride="carousel">
      <div class="carousel-indicators">
        @for (item of settings().heroSlides; track $index) {
          <button type="button" data-bs-target="#heroCarousel" [attr.data-bs-slide-to]="$index" [class.active]="$index === 0" aria-current="true"></button>
        }
      </div>
      
      <div class="carousel-inner">
        @for (item of settings().heroSlides; track item.title; let i = $index) {
          <div class="carousel-item" [class.active]="i === 0" data-bs-interval="5000">
            <div class="hero-overlay d-flex align-items-center" [style.backgroundImage]="'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(' + item.image + ')'" style="height: 80vh; background-position: center; background-size: cover;">
              <div class="container text-center text-white">
                <h1 class="display-2 fw-bold mb-3 animate__animated animate__fadeInDown">{{ item.title }}</h1>
                <p class="lead fs-4 mb-5 animate__animated animate__fadeInUp">{{ item.description }}</p>
                
                <!-- ✅ Search Bar -->
                <div class="row justify-content-center mb-4">
                  <div class="col-md-6">
                    <div class="input-group input-group-lg shadow-lg rounded-pill overflow-hidden">
                      <input type="text" 
                             class="form-control border-0 ps-4" 
                             placeholder="Search jewelry, watches, bracelets..."
                             [(ngModel)]="searchQuery"
                             (keyup.enter)="search()">
                      <button class="btn btn-warning px-4 fw-bold" (click)="search()">
                        <i class="bi bi-search me-1"></i> Search
                      </button>
                    </div>
                  </div>
                </div>

                <a routerLink="/shop" class="btn btn-outline-light btn-lg px-5 py-3 fw-bold rounded-pill text-uppercase">Shop Collection</a>
              </div>
            </div>
          </div>
        }
      </div>

      <button class="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Previous</span>
      </button>
      <button class="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next">
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Next</span>
      </button>
    </div>

    <!-- Categories Section -->
    <section class="container py-5 section-animate">
      <div class="text-center mb-5">
        <h2 class="display-5">Shop By Category</h2>
        <div class="mx-auto bg-warning" style="height: 3px; width: 60px;"></div>
      </div>
      <div class="row g-4">
        @for (cat of categoryService.getCategories()(); track cat.id) {
          <div class="col-md-3">
            <a [routerLink]="['/shop']" [queryParams]="{category: cat.name}" class="text-decoration-none">
              <div class="card bg-dark text-white border-0 overflow-hidden shadow">
                <img [src]="cat.imageUrl" class="card-img" 
                     style="height: 250px; object-fit: cover; opacity: 0.7;"
                     onerror="this.src='https://images.unsplash.com/photo-1543854521-a265c2ba5539?auto=format&fit=crop&w=800&q=80'">
                <div class="card-img-overlay d-flex flex-column justify-content-center text-center">
                  <h4 class="card-title fw-bold mb-0 text-uppercase" style="letter-spacing: 2px;">{{ cat.name }}</h4>
                </div>
              </div>
            </a>
          </div>
        }
      </div>
    </section>

    <!-- Featured Products -->
    <section class="bg-light py-5 section-animate delay-1">
      <div class="container">
        <div class="d-flex justify-content-between align-items-end mb-5">
          <div>
            <h2 class="display-5 mb-0">Featured Collection</h2>
            <p class="text-muted">Our most popular designs this season</p>
          </div>
          <a routerLink="/shop" class="btn btn-link text-dark fw-bold">View All</a>
        </div>
        <div class="row g-4">
          @for (prod of productService.getProducts()(); track prod.id) {
            @if(prod.featured) {
              <div class="col-md-4">
                <div class="card h-100 shadow-sm border-0">
                  <div class="position-relative overflow-hidden">
                    <img [src]="prod.imageUrl" class="card-img-top product-img" [alt]="prod.name" style="height: 300px; object-fit: cover; transition: transform 0.5s;">
                    @if(prod.price > 300) {
                      <span class="position-absolute top-0 start-0 m-3 badge bg-dark">Premium</span>
                    }
                  </div>
                  <div class="card-body text-center p-4">
                    <p class="text-muted small text-uppercase mb-1">{{ prod.categoryName }}</p>
                    <h5 class="card-title mb-2">{{ prod.name }}</h5>
                    <p class="text-warning fw-bold fs-5 mb-3">৳ {{ prod.price | number:'1.0-0' }}</p>
                    <a [routerLink]="['/product', prod.id]" class="btn btn-outline-dark w-100 rounded-pill">View Details</a>
                  </div>
                </div>
              </div>
            }
          }
        </div>
      </div>
    </section>

    <!-- Promo Banner -->
    <section class="container py-5 my-5 section-animate delay-2">
      <div class="bg-dark text-white p-5 rounded-4 shadow-lg text-center position-relative overflow-hidden">
        <div class="position-relative z-1">
          <h2 class="h1 mb-3">{{ settings().promoTitle }}</h2>
          <p class="lead mb-4">{{ settings().promoDescription }}</p>
          <a routerLink="/contact" class="btn btn-warning px-4 py-2 fw-bold rounded-pill">{{ settings().promoButtonText }}</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .product-img:hover {
      transform: scale(1.1);
    }
    .carousel-indicators [button] {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      margin: 0 5px;
    }
  `]
})
export class HomeComponent {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  settingsService = inject(SiteSettingsService);
  router = inject(Router);
  settings = this.settingsService.settings;
  searchQuery = '';

  search() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/shop'], { 
        queryParams: { search: this.searchQuery.trim() } 
      });
    }
  }
}