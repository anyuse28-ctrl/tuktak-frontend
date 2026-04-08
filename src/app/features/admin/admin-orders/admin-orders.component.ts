import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { OrderStatus } from '../../../core/models/order.model';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container py-5">
      <h1 class="mb-5 display-6 fw-bold">Order Management</h1>

      @if (error()) {
        <div class="alert alert-danger mb-4 shadow-sm rounded-3 dismissible fade show">
           <i class="bi bi-exclamation-octagon-fill me-2"></i> {{ error() }}
           <button type="button" class="btn-close float-end" (click)="error.set(null)"></button>
        </div>
      }

      <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover mb-0 align-middle">
            <thead class="bg-light">
              <tr>
                <th class="py-3 ps-4">Order ID</th>
                <th class="py-3">Date</th>
                <th class="py-3">Customer</th>
                <th class="py-3">Amount</th>
                <th class="py-3">Status</th>
                <th class="py-3 text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (order of orderService.getOrders()(); track order.id) {
                <tr>
                  <td class="ps-4 fw-bold">{{ order.orderNumber }}</td>
                  <td>{{ order.orderDate | date:'mediumDate' }}</td>
                  <td>
                    <div class="fw-bold">{{ order.customerName }}</div>
                    <div class="small text-muted">{{ order.customerEmail }}</div>
                  </td>
                  <td class="fw-bold">{{ order.totalAmount | currency:'BDT ' }}</td>
                  <td>
                    <select class="form-select form-select-sm rounded-pill border-0 shadow-sm" 
                            [ngClass]="getStatusClass(order.status || '')"
                            [ngModel]="order.status" 
                            (ngModelChange)="updateStatus(order.id!, $event)">
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </td>
                  <td class="text-end pe-4">
                    <a [routerLink]="['/invoice', order.id]" class="btn btn-sm btn-outline-primary rounded-pill me-2 px-3">
                      <i class="bi bi-receipt me-1"></i> Invoice
                    </a>
                    <button class="btn btn-sm btn-outline-danger rounded-pill px-3" (click)="deleteOrder(order.id!)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="text-center py-5 text-muted">No orders found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-select.PENDING { background-color: #fff3cd; color: #856404; }
    .form-select.CONFIRMED { background-color: #d1ecf1; color: #0c5460; }
    .form-select.PROCESSING { background-color: #cce5ff; color: #004085; }
    .form-select.SHIPPED { background-color: #d1ecf1; color: #0c5460; }
    .form-select.DELIVERED { background-color: #d4edda; color: #155724; }
    .form-select.CANCELLED { background-color: #f8d7da; color: #721c24; }
  `]
})
export class AdminOrdersComponent {
  orderService = inject(OrderService);
  error = signal<string | null>(null);

  updateStatus(id: number, status: OrderStatus) {
    this.error.set(null);
    this.orderService.updateStatus(id, status).subscribe({
      error: (err) => this.error.set(err.error?.message || 'Failed to update order status')
    });
  }

  deleteOrder(id: number) {
    if (confirm('Are you sure you want to delete this order?')) {
      this.orderService.deleteOrder(id).subscribe({
        error: (err) => this.error.set(err.error?.message || 'Failed to delete order')
      });
    }
  }

  getStatusClass(status: string): string {
    return status;
  }
}
