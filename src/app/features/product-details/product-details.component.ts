import { Component, inject, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { StockService } from '../../core/services/stock.service';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (product()) {
      <div class="container py-5 section-animate">
        <div class="row g-5">
          <div class="col-md-6">
            <div class="card overflow-hidden rounded-4 shadow-sm border-0 detail-image-wrap">
              <img [src]="product()?.imageUrl" class="img-fluid detail-image" [alt]="product()?.name">
            </div>
          </div>
          <div class="col-md-6 detail-content">
            <nav aria-label="breadcrumb">
              <ol class="breadcrumb">
                <li class="breadcrumb-item"><a routerLink="/shop" class="text-decoration-none">Shop</a></li>
                <li class="breadcrumb-item active">{{ product()?.categoryName }}</li>
              </ol>
            </nav>
            <h1 class="display-5 fw-bold mb-3 detail-title">{{ product()?.name }}</h1>

            <!-- ✅ FIXED: Show discounted price if discount exists -->
            @if (product()?.discountPercent && product()!.discountPercent! > 0) {
              <div class="mb-4 detail-price">
                <div class="d-flex align-items-center gap-3 flex-wrap">
                  <h2 class="text-warning fw-bold mb-0">
                    {{ product()!.price * (1 - product()!.discountPercent! / 100) | currency:'BDT ' }}
                  </h2>
                  <h5 class="text-muted text-decoration-line-through mb-0">
                    {{ product()?.price | currency:'BDT ' }}
                  </h5>
                </div>
                <span class="badge bg-danger mt-2 fs-6 px-3 py-2 rounded-pill">
                  <i class="bi bi-tag-fill me-1"></i>
                  Save {{ product()!.discountPercent }}% — ৳ {{ product()!.price * product()!.discountPercent! / 100 | number:'1.0-0' }} off
                </span>
              </div>
            } @else {
              <h2 class="text-warning fw-bold mb-4 detail-price">{{ product()?.price | currency:'BDT ' }}</h2>
            }

            <p class="lead text-muted mb-5">{{ product()?.description }}</p>

            <div class="mb-4">
              <p class="mb-2 fw-bold d-flex align-items-center gap-2">
                Availability:
                <span [class.text-success]="getProductStock(product()!.id!) > 0"
                      [class.text-danger]="getProductStock(product()!.id!) <= 0">
                  {{ getProductStock(product()!.id!) > 0 ?
                     'In Stock (' + getProductStock(product()!.id!) + ')' :
                     'Out of Stock' }}
                </span>
                @if (getProductStock(product()!.id!) > 0 &&
                      getProductStock(product()!.id!) < 5) {
                  <span class="badge bg-danger rounded-pill">Low Stock!</span>
                }
              </p>
            </div>

            @if (errorMessage()) {
              <div class="alert alert-danger py-2 mb-4 small rounded-3">
                 <i class="bi bi-exclamation-circle me-1"></i> {{ errorMessage() }}
              </div>
            }

            <div class="d-flex align-items-center gap-3 mb-5">
              <div class="input-group" style="width: 140px;">
                <button (click)="qty.set(qty() > 1 ? qty() - 1 : 1)" class="btn btn-outline-dark border-1">-</button>
                <input type="number" class="form-control text-center border-dark border-1" [value]="qty()" readonly>
                <button (click)="qty.set(qty() < getProductStock(product()!.id!) ? qty() + 1 : qty())"
                        class="btn btn-outline-dark border-1"
                        [disabled]="qty() >= getProductStock(product()!.id!)">+</button>
              </div>
              <button
                [disabled]="getProductStock(product()!.id!) <= 0"
                (click)="addToCart()"
                class="btn btn-dark btn-lg px-5 rounded-pill flex-grow-1 flex-md-grow-0 add-cart-btn">
                Add to Cart
              </button>
            </div>

            <div class="card bg-light border-0 p-3 rounded-4">
              <div class="d-flex gap-3 align-items-center">
                <div class="bg-white p-2 rounded-3 shadow-sm"><i class="bi bi-truck fs-4"></i></div>
                <div>
                  <h6 class="mb-0 fw-bold">Free Insured Delivery</h6>
                  <p class="small text-muted mb-0">On all orders above ৳500</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="container py-5 text-center">
        <h3>Product Not Found</h3>
        <a routerLink="/shop" class="btn btn-warning mt-3">Back to Shop</a>
      </div>
    }
  `,
  styles: [`
    .detail-image-wrap {
      animation: imagePop 0.6s ease both;
    }

    .detail-image {
      transition: transform 0.5s ease, filter 0.45s ease;
    }

    .detail-image:hover {
      transform: scale(1.05);
      filter: saturate(1.06);
    }

    .detail-content {
      animation: contentSlide 0.65s ease both;
    }

    .detail-title,
    .detail-price {
      animation: fadeInSoft 0.55s ease both;
    }

    .add-cart-btn {
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }

    .add-cart-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 22px rgba(0, 0, 0, 0.22);
    }

    @keyframes imagePop {
      from { opacity: 0; transform: translateY(16px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes contentSlide {
      from { opacity: 0; transform: translateX(16px); }
      to { opacity: 1; transform: translateX(0); }
    }

    @keyframes fadeInSoft {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `]
})
export class ProductDetailsComponent {
  id = input.required<string>();
  productService = inject(ProductService);
  cartService = inject(CartService);
  stockService = inject(StockService);
  qty = signal(1);
  errorMessage = signal<string | null>(null);

  product = computed(() => {
    const idNum = Number(this.id());
    return this.productService.getProducts()().find(p => p.id === idNum);
  });

  getProductStock(productId: number): number {
    return this.stockService.getStocks()().find(s => s.productId === productId)?.quantityAvailable || 0;
  }

  addToCart() {
    const prod = this.product();
    if (prod) {
      try {
        this.errorMessage.set(null);
        this.cartService.addToCart(prod, this.qty());
        const btn = document.activeElement as HTMLButtonElement;
        if (btn) {
          const originalText = btn.innerHTML;
          btn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Added!';
          btn.classList.replace('btn-dark', 'btn-success');
          setTimeout(() => {
            btn.innerHTML = originalText;
            btn.classList.replace('btn-success', 'btn-dark');
          }, 2000);
        }
      } catch (err: any) {
        this.errorMessage.set(err.message);
      }
    }
  }
}