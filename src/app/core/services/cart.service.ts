import { Injectable, signal, computed, inject } from '@angular/core';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart.model';
import { StockService } from './stock.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private stockService = inject(StockService);
  cartItems = signal<CartItem[]>(this.loadCart());

  cartCount = computed(() => this.cartItems().reduce((acc, item) => acc + item.quantity, 0));
  cartTotal = computed(() => this.cartItems().reduce((acc, item) => acc + (item.price * item.quantity), 0));

  private loadCart(): CartItem[] {
    const data = localStorage.getItem('tuktak_cart');
    return data ? JSON.parse(data) : [];
  }

  addToCart(product: Product, quantity: number = 1) {
    const items = this.cartItems();
    const existingIndex = items.findIndex(i => i.id === product.id);
    const currentQty = existingIndex > -1 ? items[existingIndex].quantity : 0;

    const stock = this.stockService.getStocks()().find(s => s.productId === product.id);
    const availableStock = stock ? stock.quantityAvailable : 0;

    if (currentQty + quantity > availableStock) {
      throw new Error(`Only ${availableStock} units available for ${product.name}`);
    }

    if (existingIndex > -1) {
      const updatedItems = [...items];
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: updatedItems[existingIndex].quantity + quantity
      };
      this.cartItems.set(updatedItems);
    } else {
      this.cartItems.set([...items, { ...product, quantity }]);
    }
    this.saveCart();
  }

  updateQuantity(id: number, quantity: number) {
    if (quantity <= 0) {
      this.removeItem(id);
      return;
    }

    const stock = this.stockService.getStocks()().find(s => s.productId === id);
    const availableStock = stock ? stock.quantityAvailable : 0;

    if (quantity > availableStock) {
      throw new Error(`Only ${availableStock} units available.`);
    }

    this.cartItems.update(items => items.map(item =>
      item.id === id ? { ...item, quantity } : item
    ));
    this.saveCart();
  }

  removeItem(id: number) {
    this.cartItems.update(items => items.filter(i => i.id !== id));
    this.saveCart();
  }

  clearCart() {
    this.cartItems.set([]);
    this.saveCart();
  }

  private saveCart() {
    localStorage.setItem('tuktak_cart', JSON.stringify(this.cartItems()));
  }
}
