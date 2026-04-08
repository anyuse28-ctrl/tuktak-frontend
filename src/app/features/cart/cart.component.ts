import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { StockService } from '../../core/services/stock.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container py-5">
      <h1 class="mb-5 display-6 fw-bold">Your Shopping Bag</h1>
      
      @if (cartService.cartItems().length > 0) {
        <div class="row g-4">
          <div class="col-lg-8">
            <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
              <ul class="list-group list-group-flush">
                @for (item of cartService.cartItems(); track item.id) {
                  <li class="list-group-item p-4">
                    <div class="row align-items-center">
                      <div class="col-3 col-md-2">
                        <img [src]="item.imageUrl" class="img-fluid rounded-3" [alt]="item.name">
                      </div>
                      <div class="col-5 col-md-5">
                        <h6 class="fw-bold mb-1">{{ item.name }}</h6>
                        <p class="small text-muted mb-0">Unit: {{ item.price | currency:'BDT ' }}</p>
                      </div>
                      <div class="col-4 col-md-3">
                        <div class="input-group input-group-sm">
                          <button (click)="cartService.updateQuantity(item.id!, item.quantity - 1)" class="btn btn-outline-secondary">-</button>
                          <input type="text" class="form-control text-center bg-white" [value]="item.quantity" readonly>
                          <button (click)="cartService.updateQuantity(item.id!, item.quantity + 1)" 
                                  class="btn btn-outline-secondary" 
                                  [disabled]="item.quantity >= getProductStock(item.id!)">+</button>
                        </div>
                      </div>
                      <div class="col-2 d-none d-md-block text-end">
                        <p class="fw-bold mb-0">{{ item.price * item.quantity | currency:'BDT ' }}</p>
                        <button (click)="cartService.removeItem(item.id!)" class="btn btn-link link-danger p-0 small">Remove</button>
                      </div>
                      <div class="col-12 d-md-none mt-2 text-end">
                         <span class="fw-bold me-3">{{ item.price * item.quantity | currency:'BDT ' }}</span>
                         <button (click)="cartService.removeItem(item.id!)" class="btn btn-link link-danger p-0 small">Remove</button>
                      </div>
                    </div>
                  </li>
                }
              </ul>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="card border-0 shadow-sm rounded-4 p-4">
              <h5 class="fw-bold mb-4">Order Summary</h5>
              <div class="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span>{{ cartService.cartTotal() | currency:'BDT ' }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span>Shipping</span>
                <span class="text-success">Free</span>
              </div>
              <hr>
              <div class="d-flex justify-content-between mb-4">
                <span class="fw-bold fs-5">Total</span>
                <span class="fw-bold fs-5 text-warning">{{ cartService.cartTotal() | currency:'BDT ' }}</span>
              </div>
              <a routerLink="/checkout" class="btn btn-dark w-100 py-3 rounded-pill fw-bold">Proceed to Checkout</a>
              <a routerLink="/shop" class="btn btn-link w-100 mt-2 text-dark text-decoration-none">Continue Shopping</a>
            </div>
          </div>
        </div>
      } @else {
        <div class="text-center py-5">
          <i class="bi bi-bag-x fs-1 text-muted mb-4 d-block"></i>
          <h3>Your bag is empty</h3>
          <p class="text-muted">Explore our collection and find something beautiful.</p>
          <a routerLink="/shop" class="btn btn-warning mt-3 px-5 py-2 rounded-pill fw-bold">Start Shopping</a>
        </div>
      }
    </div>
  `
})
export class CartComponent {
  cartService = inject(CartService);
  stockService = inject(StockService);

  getProductStock(productId: number): number {
    return this.stockService.getStocks()().find(s => s.productId === productId)?.quantityAvailable || 0;
  }
}
