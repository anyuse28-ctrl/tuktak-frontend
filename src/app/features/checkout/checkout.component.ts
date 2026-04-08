import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-5">
      @if (!isOrdered()) {
        <h1 class="mb-5 display-6 fw-bold">Checkout</h1>
        
        @if (errorMessage()) {
          <div class="alert alert-danger mb-4 shadow-sm rounded-3">
             <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage() }}
          </div>
        }

        <div class="row g-5">
          <div class="col-lg-7">
            <form (submit)="placeOrder()">
              <h5 class="mb-4">Shipping Information</h5>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Full Name</label>
                  <input type="text" class="form-control rounded-3" [(ngModel)]="customer.name" name="name" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Phone Number</label>
                  <input type="text" class="form-control rounded-3" [(ngModel)]="customer.phone" name="phone" required>
                </div>
                <div class="col-12">
                  <label class="form-label">Email Address</label>
                  <input type="email" class="form-control rounded-3" [(ngModel)]="customer.email" name="email" required>
                </div>
                <div class="col-12">
                  <label class="form-label">Shipping Address</label>
                  <textarea class="form-control rounded-3" rows="3" [(ngModel)]="customer.address" name="address" required></textarea>
                </div>
              </div>

              <h5 class="mb-4 mt-5">Payment Method</h5>
              <div class="card border-0 shadow-sm p-4 bg-light mb-4">
                <div class="form-check mb-2">
                  <input
                    class="form-check-input"
                    type="radio"
                    name="pay"
                    id="cod"
                    [value]="'COD'"
                    [(ngModel)]="paymentMethod"
                  >
                  <label class="form-check-label" for="cod">Cash on Delivery</label>
                </div>

                <div class="form-check mb-2">
                  <input
                    class="form-check-input"
                    type="radio"
                    name="pay"
                    id="bkash"
                    [value]="'BKASH'"
                    [(ngModel)]="paymentMethod"
                  >
                  <label class="form-check-label" for="bkash">bKash (Digital Payment)</label>
                </div>

                <div class="form-check mb-3">
                  <input
                    class="form-check-input"
                    type="radio"
                    name="pay"
                    id="card"
                    [value]="'CARD'"
                    [(ngModel)]="paymentMethod"
                  >
                  <label class="form-check-label" for="card">Card Payment (Visa/MasterCard)</label>
                </div>

                @if (paymentMethod === 'BKASH') {
                  <div class="mt-3 border-top pt-3">
                    <p class="small text-muted mb-2">
                      Send the payment to our official bKash merchant number and enter the details below.
                    </p>
                    <div class="mb-2">
                      <label class="form-label small">Your bKash Number</label>
                      <input
                        type="tel"
                        class="form-control form-control-sm rounded-3"
                        [(ngModel)]="bkash.number"
                        name="bkashNumber"
                        placeholder="01XXXXXXXXX"
                      >
                    </div>
                    <div class="mb-2">
                      <label class="form-label small">Transaction ID</label>
                      <input
                        type="text"
                        class="form-control form-control-sm rounded-3"
                        [(ngModel)]="bkash.transactionId"
                        name="bkashTxnId"
                        placeholder="bKash transaction ID"
                      >
                    </div>
                  </div>
                }

                @if (paymentMethod === 'CARD') {
                  <div class="mt-3 border-top pt-3">
                    <p class="small text-muted mb-2">
                      Enter your card details. This is a demo form – connect to a real gateway later.
                    </p>
                    <div class="mb-2">
                      <label class="form-label small">Card Number</label>
                      <input
                        type="text"
                        class="form-control form-control-sm rounded-3"
                        [(ngModel)]="card.number"
                        name="cardNumber"
                        placeholder="XXXX XXXX XXXX XXXX"
                      >
                    </div>
                    <div class="row g-2">
                      <div class="col-6">
                        <label class="form-label small">Expiry (MM/YY)</label>
                        <input
                          type="text"
                          class="form-control form-control-sm rounded-3"
                          [(ngModel)]="card.expiry"
                          name="cardExpiry"
                          placeholder="MM/YY"
                        >
                      </div>
                      <div class="col-6">
                        <label class="form-label small">CVV</label>
                        <input
                          type="password"
                          class="form-control form-control-sm rounded-3"
                          [(ngModel)]="card.cvv"
                          name="cardCvv"
                          placeholder="***"
                        >
                      </div>
                    </div>
                  </div>
                }
              </div>

              <button
                class="btn btn-warning btn-lg w-100 py-3 rounded-pill fw-bold"
                [disabled]="cartService.cartItems().length === 0"
              >
                Complete Order
              </button>
            </form>
          </div>

          <div class="col-lg-5">
            <div class="card border-0 shadow-sm rounded-4 p-4 bg-light">
              <h5 class="fw-bold mb-4">Your Order</h5>
              @for (item of cartService.cartItems(); track item.id) {
                <div class="d-flex justify-content-between mb-3 border-bottom pb-2">
                  <div class="d-flex gap-3">
                    <img [src]="item.imageUrl" style="width: 50px; height: 50px; object-fit: cover;" class="rounded">
                    <div>
                      <p class="mb-0 fw-bold small">{{ item.name }}</p>
                      <p class="mb-0 text-muted small">Qty: {{ item.quantity }}</p>
                    </div>
                  </div>
                  <span class="small fw-bold">{{ item.price * item.quantity | currency:'BDT ' }}</span>
                </div>
              }
              <div class="d-flex justify-content-between mb-2 mt-4">
                <span class="fw-bold">Total Amount</span>
                <span class="fw-bold text-warning fs-5">{{ cartService.cartTotal() | currency:'BDT ' }}</span>
              </div>
            </div>
          </div>
        </div>
      } @else {
        <div class="text-center py-5">
          <div class="display-1 text-success mb-4"><i class="bi bi-check-circle-fill"></i></div>
          <h2 class="display-5 fw-bold mb-3">Order Successful!</h2>
          <p class="lead mb-4">Thank you for shopping with TukTak Deal. Your order has been placed successfully.</p>
          <div class="d-flex justify-content-center gap-3">
            <a routerLink="/shop" class="btn btn-outline-dark px-4 py-2 rounded-pill">Continue Shopping</a>
            @if(lastOrderId) {
              <a [routerLink]="['/invoice', lastOrderId]" class="btn btn-warning px-4 py-2 rounded-pill fw-bold">View Invoice</a>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class CheckoutComponent {
  cartService = inject(CartService);
  orderService = inject(OrderService);
  isOrdered = signal(false);
  errorMessage = signal<string | null>(null);
  lastOrderId: number | null = null;

  customer = {
    name: '',
    email: '',
    phone: '',
    address: ''
  };

  // COD | BKASH | CARD
  paymentMethod: 'COD' | 'BKASH' | 'CARD' = 'COD';

  bkash = {
    number: '',
    transactionId: ''
  };

  card = {
    number: '',
    expiry: '',
    cvv: ''
  };

  private buildPaymentNotes(): string {
    if (this.paymentMethod === 'BKASH') {
      return `Payment Method: bKash
Number: ${this.bkash.number || 'N/A'}
Transaction ID: ${this.bkash.transactionId || 'N/A'}`;
    }

    if (this.paymentMethod === 'CARD') {
      return `Payment Method: Card
Card Number (masked): ${this.card.number ? '**** **** **** ' + this.card.number.slice(-4) : 'N/A'}
Expiry: ${this.card.expiry || 'N/A'}`;
    }

    return 'Payment Method: Cash on Delivery';
  }

  placeOrder() {
    if (this.cartService.cartItems().length === 0) {
      this.errorMessage.set('Your cart is empty!');
      return;
    }

    this.errorMessage.set(null);
    const newOrder: Order = {
      customerName: this.customer.name,
      customerEmail: this.customer.email,
      customerPhone: this.customer.phone,
      shippingAddress: this.customer.address,
      totalAmount: this.cartService.cartTotal(),
      orderItems: this.cartService.cartItems().map(item => ({
        productId: item.id!,
        quantity: item.quantity,
        unitPrice: item.price
      })),
      notes: this.buildPaymentNotes()
    };

    this.orderService.placeOrder(newOrder).subscribe({
      next: (order) => {
        this.lastOrderId = order.id || null;
        this.isOrdered.set(true);
        this.cartService.clearCart();
        window.scrollTo(0, 0);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to place order. Please try again.');
        window.scrollTo(0, 0);
      }
    });
  }
}
