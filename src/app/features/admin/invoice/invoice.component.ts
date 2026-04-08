import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="container py-5" *ngIf="order; else noOrder">
      <div class="d-flex justify-content-between align-items-center mb-4 no-print">
        <a routerLink="/admin/orders" class="btn btn-outline-secondary rounded-pill">
          <i class="bi bi-arrow-left"></i> Back to Orders
        </a>
        <button class="btn btn-primary rounded-pill px-4" (click)="printInvoice()">
          <i class="bi bi-printer me-2"></i> Print Invoice
        </button>
      </div>

      <div class="card border-0 shadow-lg rounded-4 overflow-hidden" id="invoice">
        <div class="card-body p-5">
          <div class="row mb-5">
            <div class="col-6">
              <h2 class="fw-bold text-primary mb-2">TukTak Deal</h2>
              <p class="text-muted mb-0">Premium Jewelry & Accessories</p>
            </div>
            <div class="col-6 text-end">
              <h1 class="display-6 fw-bold text-uppercase text-secondary mb-2">Invoice</h1>
              <p class="mb-1"><strong>Date:</strong> {{ order.orderDate | date:'longDate' }}</p>
              <p class="mb-0"><strong>Invoice #:</strong> {{ order.orderNumber }}</p>
            </div>
          </div>

          <div class="row mb-5">
            <div class="col-6">
              <h6 class="text-uppercase text-muted fw-bold small mb-3">Bill To:</h6>
              <h5 class="fw-bold mb-1">{{ order.customerName }}</h5>
              <p class="mb-1">{{ order.shippingAddress }}</p>
              <p class="mb-0">{{ order.customerEmail }}</p>
            </div>
            <div class="col-6 text-end">
              <h6 class="text-uppercase text-muted fw-bold small mb-3">Status:</h6>
              <div class="mt-2">
                 <span class="badge" [ngClass]="getStatusClass(order.status || '')">{{ order.status }}</span>
              </div>
            </div>
          </div>

          <table class="table mb-5">
            <thead class="bg-light">
              <tr>
                <th class="py-3 ps-3">Item Description</th>
                <th class="py-3 text-center">Quantity</th>
                <th class="py-3 text-end">Unit Price</th>
                <th class="py-3 text-end pe-3">Total</th>
              </tr>
            </thead>
            <tbody>
              @for (item of order.orderItems; track item.id) {
                <tr>
                  <td class="py-3 ps-3">
                    <div class="fw-bold">{{ item.productName }}</div>
                  </td>
                  <td class="py-3 text-center">{{ item.quantity }}</td>
                  <td class="py-3 text-end">{{ item.unitPrice | currency:'BDT ' }}</td>
                  <td class="py-3 text-end pe-3 fw-bold">{{ item.unitPrice * item.quantity | currency:'BDT ' }}</td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" class="text-end pt-4 pb-2 border-0">Subtotal</td>
                <td class="text-end pt-4 pb-2 border-0 pe-3">{{ order.totalAmount | currency:'BDT ' }}</td>
              </tr>
              <tr>
                <td colspan="3" class="text-end py-2 border-0">Shipping</td>
                <td class="text-end py-2 border-0 pe-3">Free</td>
              </tr>
              <tr>
                <td colspan="3" class="text-end pt-2 pb-4 border-0 fw-bold fs-5">Total</td>
                <td class="text-end pt-2 pb-4 border-0 pe-3 fw-bold fs-5 text-primary">{{ order.totalAmount | currency:'BDT ' }}</td>
              </tr>
            </tfoot>
          </table>

          <div class="text-center text-muted small mt-5 pt-5 border-top">
            <p class="mb-1">Thank you for your business!</p>
            <p class="mb-0">If you have any questions about this invoice, please contact support&#64;tuktakdeal.com</p>
          </div>
        </div>
      </div>
    </div>

    <ng-template #noOrder>
      <div class="container py-5 text-center">
        <div class="display-1 text-muted mb-4"><i class="bi bi-search"></i></div>
        <h3>Order not found</h3>
        <a routerLink="/shop" class="btn btn-primary rounded-pill mt-3">Go to Shop</a>
      </div>
    </ng-template>
  `,
  styles: [`
    @media print {
      @page {
        size: A4;
        margin: 10mm;
      }

      app-navbar,
      app-footer {
        display: none !important;
      }

      body {
        -webkit-print-color-adjust: exact;
        margin: 0;
      }

      .no-print {
        display: none !important;
      }

      #invoice {
        box-shadow: none !important;
        border: none !important;
        margin: 0 !important;
        page-break-inside: avoid;
      }

      #invoice .card-body {
        padding: 16px !important;
      }

      #invoice h1,
      #invoice h2 {
        font-size: 1.6rem !important;
      }

      #invoice .display-6 {
        font-size: 1.8rem !important;
      }

      #invoice table {
        page-break-inside: avoid;
      }

      #invoice tfoot {
        page-break-inside: avoid;
      }
    }
    .badge.PENDING { background-color: #ffc107; color: #000; }
    .badge.CONFIRMED { background-color: #0d6efd; color: white; }
    .badge.PROCESSING { background-color: #cce5ff; color: #004085; }
    .badge.SHIPPED { background-color: #17a2b8; color: white; }
    .badge.DELIVERED { background-color: #198754; color: white; }
    .badge.CANCELLED { background-color: #dc3545; color: white; }
  `]
})
export class InvoiceComponent implements OnInit {
  route = inject(ActivatedRoute);
  orderService = inject(OrderService);
  order: Order | undefined;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.orderService.getOrderById(Number(id)).subscribe({
        next: (order) => this.order = order
      });
    }
  }

  printInvoice() {
    window.print();
  }

  getStatusClass(status: string): string {
    return status;
  }
}
