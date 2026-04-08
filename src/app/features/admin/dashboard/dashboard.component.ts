import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { OrderService } from '../../../core/services/order.service';
import { StockService } from '../../../core/services/stock.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container-fluid py-4 px-lg-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="fw-bold">Admin Dashboard</h2>
        <div class="text-muted">{{ today | date:'longDate' }}</div>
      </div>

      <div class="row g-4 mb-5">
        <div class="col-md-3">
          <div class="card border-0 shadow-sm p-4 bg-primary text-white h-100 rounded-4">
            <h6 class="text-uppercase small mb-2 opacity-75">Total Products</h6>
            <h2 class="fw-bold mb-0">{{ stats().totalProducts }}</h2>
            <i class="bi bi-gem position-absolute end-0 bottom-0 m-3 opacity-25 fs-1"></i>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm p-4 bg-info text-white h-100 rounded-4">
            <h6 class="text-uppercase small mb-2 opacity-75">Total Stock</h6>
            <h2 class="fw-bold mb-0">{{ stats().totalStock }}</h2>
            <i class="bi bi-box-seam position-absolute end-0 bottom-0 m-3 opacity-25 fs-1"></i>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm p-4 bg-success text-white h-100 rounded-4">
            <h6 class="text-uppercase small mb-2 opacity-75">Inventory Value</h6>
            <h2 class="fw-bold mb-0">{{ stats().totalValue | currency:'BDT ' }}</h2>
            <i class="bi bi-currency-dollar position-absolute end-0 bottom-0 m-3 opacity-25 fs-1"></i>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm p-4 bg-dark text-white h-100 rounded-4">
            <h6 class="text-uppercase small mb-2 opacity-75">Total Orders</h6>
            <h2 class="fw-bold mb-0">{{ stats().totalOrders }}</h2>
            <i class="bi bi-bag position-absolute end-0 bottom-0 m-3 opacity-25 fs-1"></i>
          </div>
        </div>
      </div>

      <!-- Inventory Summary Section -->
      <div class="row g-4 mb-5">
        <div class="col-12">
          <div class="card border-0 shadow-sm rounded-4 p-4">
            <h5 class="fw-bold mb-4">Inventory Health</h5>
            <div class="row text-center">
              <div class="col-md-4 border-end">
                <div class="display-6 fw-bold text-primary">{{ stats().totalProducts }}</div>
                <div class="text-muted small text-uppercase fw-bold mt-2">Unique SKUs</div>
              </div>
              <div class="col-md-4 border-end">
                <div class="display-6 fw-bold" [class.text-warning]="stats().lowStock > 0" [class.text-muted]="stats().lowStock === 0">{{ stats().lowStock }}</div>
                <div class="text-muted small text-uppercase fw-bold mt-2">Low Stock Items</div>
              </div>
              <div class="col-md-4">
                <div class="display-6 fw-bold" [class.text-danger]="stats().outOfStock > 0" [class.text-muted]="stats().outOfStock === 0">{{ stats().outOfStock }}</div>
                <div class="text-muted small text-uppercase fw-bold mt-2">Out of Stock</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-lg-8">
          <div class="card border-0 shadow-sm p-4 rounded-4 mb-4">
            <div class="d-flex justify-content-between mb-4 align-items-center">
              <h5 class="fw-bold mb-0">Recent Products</h5>
              <a routerLink="/admin/products" class="btn btn-sm btn-outline-dark rounded-pill px-3">View All</a>
            </div>
            <div class="table-responsive">
              <table class="table table-hover align-middle">
                <thead class="bg-light">
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (prod of recentProducts(); track prod.id) {
                    <tr>
                      <td>
                        <div class="d-flex align-items-center gap-2">
                          <img [src]="prod.imageUrl" style="width: 40px; height: 40px; object-fit: cover;" class="rounded-3 shadow-sm">
                          <span class="small fw-bold">{{ prod.name }}</span>
                        </div>
                      </td>
                      <td><span class="badge border text-dark fw-normal">{{ prod.categoryName }}</span></td>
                      <td class="small fw-bold">{{ prod.price | currency:'BDT ' }}</td>
                      <td class="small">{{ getProductStock(prod.id!) }}</td>
                      <td>
                        <span [class]="'badge rounded-pill ' + (getProductStock(prod.id!) > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger')">
                          {{ getProductStock(prod.id!) > 0 ? 'Healthy' : 'Out of Stock' }}
                        </span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <div class="col-lg-4">
           <div class="card border-0 shadow-sm p-4 rounded-4 bg-light h-100">
              <h5 class="fw-bold mb-4">Quick Actions</h5>
              <button class="btn btn-white w-100 text-start border shadow-sm mb-3 py-3 rounded-4" routerLink="/admin/products">
                <i class="bi bi-gem me-2 text-warning"></i> Manage Products
              </button>
              <button class="btn btn-white w-100 text-start border shadow-sm mb-3 py-3 rounded-4" routerLink="/admin/purchase">
                <i class="bi bi-cart-plus me-2 text-success"></i> Purchase Management
              </button>
              <button class="btn btn-white w-100 text-start border shadow-sm mb-3 py-3 rounded-4" routerLink="/admin/orders">
                <i class="bi bi-receipt me-2 text-info"></i> Manage Orders
              </button>
              <button class="btn btn-white w-100 text-start border shadow-sm py-3 rounded-4" routerLink="/">
                <i class="bi bi-eye me-2 text-dark"></i> Storefront Preview
              </button>
           </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent {
  productService = inject(ProductService);
  orderService = inject(OrderService);
  stockService = inject(StockService);
  today = new Date();

  getProductStock(productId: number): number {
    return this.stockService.getStocks()().find(s => s.productId === productId)?.quantityAvailable || 0;
  }

  stats = computed(() => {
    const products = this.productService.getProducts()();
    const orders = this.orderService.getOrders()();
    const stocks = this.stockService.getStocks()();

    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalStock: stocks.reduce((acc, s) => acc + s.quantityAvailable, 0),
      totalValue: products.reduce((acc, p) => {
        const stock = stocks.find(s => s.productId === p.id);
        return acc + (p.price * (stock?.quantityAvailable || 0));
      }, 0),
      lowStock: stocks.filter(s => s.quantityAvailable > 0 && s.quantityAvailable < 10).length,
      outOfStock: stocks.filter(s => s.quantityAvailable === 0).length,
      featuredCount: products.filter(p => p.featured).length
    };
  });

  recentProducts = computed(() => this.productService.getProducts()().slice(-5).reverse());
}
