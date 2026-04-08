import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Purchase } from '../models/purchase.model';
import { ApiResponse } from '../models/api-response.model';
import { map, Observable, tap } from 'rxjs';
import { StockService } from './stock.service';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class PurchaseService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'https://tuktak-backend.onrender.com/api/purchases';
    private readonly stockService = inject(StockService);
    private readonly productService = inject(ProductService);

    private purchasesSignal = signal<Purchase[]>([]);

    constructor() {
        this.refreshPurchases();
    }

    refreshPurchases() {
        this.http.get<ApiResponse<Purchase[]>>(this.apiUrl).subscribe(response => {
            if (response.success) {
                this.purchasesSignal.set(response.data);
            }
        });
    }

    getPurchases() {
        return this.purchasesSignal;
    }

    getPurchaseById(id: number): Observable<Purchase> {
        return this.http.get<ApiResponse<Purchase>>(`${this.apiUrl}/${id}`)
            .pipe(map(res => res.data));
    }

    addPurchase(purchase: Purchase): Observable<Purchase> {
        return this.http.post<ApiResponse<Purchase>>(this.apiUrl, purchase).pipe(
            map(res => res.data),
            tap(() => {
                this.refreshPurchases();
                this.stockService.refreshStocks();      // ✅ refresh stock
                this.productService.refreshProducts();  // ✅ refresh products
            })
        );
    }

    updatePurchase(purchase: Purchase): Observable<Purchase> {
        return this.http.put<ApiResponse<Purchase>>(`${this.apiUrl}/${purchase.id}`, purchase).pipe(
            map(res => res.data),
            tap(() => this.refreshPurchases())
        );
    }

    receivePurchase(id: number): Observable<Purchase> {
        return this.http.patch<ApiResponse<Purchase>>(`${this.apiUrl}/${id}/receive`, {}).pipe(
            map(res => res.data),
            tap(() => this.refreshPurchases())
        );
    }

    cancelPurchase(id: number): Observable<Purchase> {
        return this.http.patch<ApiResponse<Purchase>>(`${this.apiUrl}/${id}/cancel`, {}).pipe(
            map(res => res.data),
            tap(() => this.refreshPurchases())
        );
    }

    deletePurchase(id: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined),
            tap(() => this.refreshPurchases())
        );
    }
}