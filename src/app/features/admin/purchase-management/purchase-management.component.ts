import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { PurchaseService } from '../../../core/services/purchase.service';
import { Purchase, PurchaseItem } from '../../../core/models/purchase.model';

@Component({
  selector: 'app-purchase-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid py-4 px-lg-5">
      <div class="d-flex justify-content-between align-items-center mb-5">
        <h2 class="fw-bold">Purchase Management</h2>
        <button class="btn btn-dark rounded-pill px-4" (click)="openModal()">
          <i class="bi bi-plus-lg me-2"></i>New Purchase
        </button>
      </div>

      <div class="card border-0 shadow-sm rounded-4 overflow-hidden mb-5">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="bg-light p-3">
              <tr>
                <th class="ps-4">ID</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Items</th>
                <th class="text-end pe-4">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              @for (pur of purchaseService.getPurchases()(); track pur.id) {
                <tr>
                  <td class="ps-4"><code class="small fw-bold text-primary">{{ pur.purchaseNumber }}</code></td>
                  <td class="small">{{ pur.purchaseDate | date:'medium' }}</td>
                  <td>{{ pur.supplierName }}</td>
                  <td>
                    <span class="badge bg-light text-dark border">{{ pur.purchaseItems.length }} Items</span>
                  </td>
                  <td class="text-end pe-4 fw-bold text-success">{{ pur.totalAmount | currency:'BDT ' }}</td>
                </tr>
              } @empty {
                <tr>
                   <td colspan="5" class="text-center py-5 text-muted">No purchases found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Purchase Modal -->
    @if (showModal()) {
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center animate-fade-in" style="z-index: 1050;">
        <div class="bg-white rounded-4 p-4 shadow-lg w-100 mx-3 animate-slide-up" style="max-width: 800px; max-height: 90vh; overflow-y: auto;">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="fw-bold mb-0">Create New Purchase</h4>
            <button class="btn-close" (click)="showModal.set(false)"></button>
          </div>

          @if (errorMessage()) {
            <div class="alert alert-danger py-2 mb-3 small d-flex align-items-center">
              <i class="bi bi-exclamation-circle me-2"></i> {{ errorMessage() }}
            </div>
          }

          <form (submit)="savePurchase()">
            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <label class="form-label small fw-bold">Supplier Name</label>
                <input type="text" class="form-control rounded-3"
                       [(ngModel)]="newPurchase().supplierName" name="supplier" required>
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-bold">Supplier Contact</label>
                <input type="text" class="form-control rounded-3"
                       [(ngModel)]="newPurchase().supplierContact" name="supplierContact">
              </div>
              <div class="col-12">
                <label class="form-label small fw-bold">Notes</label>
                <textarea class="form-control rounded-3"
                          [(ngModel)]="newPurchase().notes" name="notes" rows="2"></textarea>
              </div>
            </div>

            <div class="mb-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0">Purchase Items</h6>
              <button type="button" class="btn btn-sm btn-outline-dark rounded-pill" (click)="addItem()">
                <i class="bi bi-plus-lg me-1"></i> Add Item
              </button>
            </div>

            <div class="table-responsive border rounded-3 mb-4" style="max-height: 300px; overflow-y: auto;">
              <table class="table table-sm align-middle mb-0">
                <thead class="bg-light sticky-top">
                  <tr>
                    <th class="ps-3">Product</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                    <th class="text-end pe-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of newPurchase().purchaseItems; track $index) {
                    <tr>
                      <td class="ps-3">
                        <select class="form-select form-select-sm rounded-3"
                                [ngModel]="item.productId"
                                (ngModelChange)="updateItem($index, 'productId', $event)"
                                [name]="'prod-' + $index" required>
                          <option [value]="0" disabled>Select Product</option>
                          @for (p of productService.getProducts()(); track p.id) {
                            <option [value]="p.id">{{ p.name }} ({{ p.sku }})</option>
                          }
                        </select>
                      </td>
                      <td style="width: 120px;">
                        <!-- ✅ FIXED: use (ngModelChange) to trigger signal update -->
                        <input type="number" class="form-control form-control-sm rounded-3"
                               [ngModel]="item.quantity"
                               (ngModelChange)="updateItem($index, 'quantity', $event)"
                               [name]="'qty-' + $index" min="1" required>
                      </td>
                      <td style="width: 160px;">
                        <div class="input-group input-group-sm">
                          <span class="input-group-text bg-light">৳</span>
                          <!-- ✅ FIXED: use (ngModelChange) to trigger signal update -->
                          <input type="number" class="form-control rounded-end-3"
                                 [ngModel]="item.unitPrice"
                                 (ngModelChange)="updateItem($index, 'price', $event)"
                                 [name]="'price-' + $index" min="0" required>
                        </div>
                      </td>
                      <td>
                        <span class="small fw-bold text-success">
                          BDT {{ item.quantity * item.unitPrice | number:'1.0-0' }}
                        </span>
                      </td>
                      <td class="text-end pe-3">
                        <button type="button" class="btn btn-link text-danger p-0" (click)="removeItem($index)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- ✅ Total updates reactively now -->
            <div class="d-flex justify-content-between align-items-center bg-light p-3 rounded-3 mb-4">
              <span class="fw-bold">Total Purchase Amount:</span>
              <span class="fs-4 fw-bold text-success">BDT {{ totalAmount() | number:'1.0-0' }}</span>
            </div>

            <div class="d-flex justify-content-end gap-2">
              <button type="button" class="btn btn-light rounded-pill px-4" (click)="showModal.set(false)">Cancel</button>
              <button type="submit" class="btn btn-dark rounded-pill px-4 shadow-sm"
                      [disabled]="(newPurchase().purchaseItems?.length || 0) === 0">
                Complete Purchase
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
export class PurchaseManagementComponent {
  productService = inject(ProductService);
  purchaseService = inject(PurchaseService);

  showModal = signal(false);
  errorMessage = signal<string | null>(null);

  newPurchase = signal<Partial<Purchase>>({
    supplierName: '',
    supplierContact: '',
    notes: '',
    purchaseItems: []
  });

  // ✅ FIXED: totalAmount now recalculates correctly because
  // updateItem() replaces the array reference, triggering the signal
  totalAmount = computed(() => {
    return this.newPurchase().purchaseItems?.reduce(
      (acc, item) => acc + (Number(item.quantity) * Number(item.unitPrice)), 0
    ) || 0;
  });

  openModal() {
    this.errorMessage.set(null);
    this.newPurchase.set({
      supplierName: '',
      supplierContact: '',
      notes: '',
      purchaseItems: [{ productId: 0, quantity: 1, unitPrice: 0 }]
    });
    this.showModal.set(true);
  }

  addItem() {
    this.newPurchase.update(prev => ({
      ...prev,
      purchaseItems: [...(prev.purchaseItems || []), { productId: 0, quantity: 1, unitPrice: 0 }]
    }));
  }

  removeItem(index: number) {
    this.newPurchase.update(prev => ({
      ...prev,
      purchaseItems: prev.purchaseItems?.filter((_, i) => i !== index)
    }));
  }

  // ✅ KEY FIX: This method creates a NEW array reference each time
  // so Angular's computed() signal detects the change and recalculates totalAmount
  updateItem(index: number, field: 'productId' | 'quantity' | 'price', value: number) {
    this.newPurchase.update(prev => {
      const items = [...(prev.purchaseItems || [])];
      if (field === 'productId') items[index] = { ...items[index], productId: +value };
      if (field === 'quantity')  items[index] = { ...items[index], quantity: +value };
      if (field === 'price')     items[index] = { ...items[index], unitPrice: +value };
      return { ...prev, purchaseItems: items };
    });
  }

  savePurchase() {
    this.errorMessage.set(null);
    const purchase = {
      ...this.newPurchase(),
      totalAmount: this.totalAmount(),
      purchaseDate: new Date().toISOString()
    } as Purchase;

    this.purchaseService.addPurchase(purchase).subscribe({
      next: () => {
        this.showModal.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to create purchase');
      }
    });
  }
}