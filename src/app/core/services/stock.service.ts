import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Stock } from '../models/stock.model';
import { ApiResponse } from '../models/api-response.model';
import { map, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StockService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'https://tuktak-backend.onrender.com/api/stocks';

    private stocksSignal = signal<Stock[]>([]);

    constructor() {
        this.refreshStocks();
    }

    refreshStocks() {
        this.http.get<ApiResponse<Stock[]>>(this.apiUrl).subscribe(response => {
            if (response.success) {
                this.stocksSignal.set(response.data);
            }
        });
    }

    getStocks() {
        return this.stocksSignal;
    }

    getStockById(id: number): Observable<Stock> {
        return this.http.get<ApiResponse<Stock>>(`${this.apiUrl}/${id}`)
            .pipe(map(res => res.data));
    }

    getStockByProductId(productId: number): Observable<Stock> {
        return this.http.get<ApiResponse<Stock>>(`${this.apiUrl}/product/${productId}`)
            .pipe(map(res => res.data));
    }

    updateStock(id: number, stock: Stock): Observable<Stock> {
        return this.http.put<ApiResponse<Stock>>(`${this.apiUrl}/${id}`, stock).pipe(
            map(res => res.data),
            tap(() => this.refreshStocks())
        );
    }

    addStock(productId: number, quantity: number): Observable<Stock> {
        return this.http.patch<ApiResponse<Stock>>(`${this.apiUrl}/product/${productId}/add`, null, {
            params: { quantity: quantity.toString() }
        }).pipe(
            map(res => res.data),
            tap(() => this.refreshStocks())
        );
    }

    reduceStock(productId: number, quantity: number): Observable<Stock> {
        return this.http.patch<ApiResponse<Stock>>(`${this.apiUrl}/product/${productId}/reduce`, null, {
            params: { quantity: quantity.toString() }
        }).pipe(
            map(res => res.data),
            tap(() => this.refreshStocks())
        );
    }

    getLowStockItems(): Observable<Stock[]> {
        return this.http.get<ApiResponse<Stock[]>>(`${this.apiUrl}/low-stock`)
            .pipe(map(res => res.data));
    }
}
