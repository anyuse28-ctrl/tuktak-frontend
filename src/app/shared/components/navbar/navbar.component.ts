import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { CategoryService } from '../../../core/services/category.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
      <div class="container">
        <a class="navbar-brand fw-bold fs-3 text-uppercase" routerLink="/">
          <span class="text-warning">TukTak</span> Deal
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarContent">
          <ul class="navbar-nav mx-auto mb-2 mb-lg-0">
            <li class="nav-item"><a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/shop" routerLinkActive="active">Shop</a></li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                Categories
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" routerLink="/shop">All Categories</a></li>
                @for (cat of categoryService.getCategories()(); track cat.id) {
                  <li>
                    <a class="dropdown-item" [routerLink]="['/shop']" [queryParams]="{ category: cat.name }">
                      {{ cat.name }}
                    </a>
                  </li>
                }
              </ul>
            </li>
            <li class="nav-item"><a class="nav-link" routerLink="/about" routerLinkActive="active">About</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/contact" routerLinkActive="active">Contact</a></li>
          </ul>
          
          <div class="d-flex align-items-center">
            <a routerLink="/cart" class="btn btn-link link-dark position-relative me-3 text-decoration-none">
              <i class="bi bi-bag-heart fs-4"></i>
              @if (cartService.cartCount() > 0) {
                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {{ cartService.cartCount() }}
                </span>
              }
            </a>
            
            @if (authService.isLoggedIn()) {
              <div class="dropdown">
                <button class="btn btn-outline-dark dropdown-toggle btn-sm" type="button" data-bs-toggle="dropdown">
                  Admin
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li><a class="dropdown-menu-item dropdown-item" routerLink="/admin/dashboard">Dashboard</a></li>
                  <li><a class="dropdown-menu-item dropdown-item" routerLink="/admin/products">Manage Products</a></li>
                  <li><a class="dropdown-menu-item dropdown-item" routerLink="/admin/purchase">Purchase Management</a></li>
                  <li><a class="dropdown-menu-item dropdown-item" routerLink="/admin/categories">Manage Categories</a></li>
                  <li><a class="dropdown-menu-item dropdown-item" routerLink="/admin/orders">Manage Orders</a></li>
                  <li><a class="dropdown-menu-item dropdown-item" routerLink="/admin/settings">Site Settings</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><button class="dropdown-item text-danger" (click)="logout()">Logout</button></li>
                </ul>
              </div>
            } @else {
              <a routerLink="/admin/login" class="btn btn-sm btn-outline-secondary">Login</a>
            }
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  cartService = inject(CartService);
  authService = inject(AuthService);
  categoryService = inject(CategoryService);
  private router = inject(Router);

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
