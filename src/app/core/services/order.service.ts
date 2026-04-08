import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Order, OrderStatus } from '../models/order.model';
import { ApiResponse } from '../models/api-response.model';
import { map, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OrderService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'https://tuktak-backend.onrender.com/api/orders';

    private ordersSignal = signal<Order[]>([]);

    constructor() {
        this.refreshOrders();
    }

    refreshOrders() {
        this.http.get<ApiResponse<Order[]>>(this.apiUrl).subscribe(response => {
            if (response.success) {
                this.ordersSignal.set(response.data);
            }
        });
    }

    getOrders() {
        return this.ordersSignal;
    }

    getOrderById(id: number): Observable<Order> {
        return this.http.get<ApiResponse<Order>>(`${this.apiUrl}/${id}`)
            .pipe(map(res => res.data));
    }

    placeOrder(order: Order): Observable<Order> {
        return this.http.post<ApiResponse<Order>>(this.apiUrl, order).pipe(
            map(res => res.data),
            tap(() => this.refreshOrders())
        );
    }

    updateOrder(order: Order): Observable<Order> {
        return this.http.put<ApiResponse<Order>>(`${this.apiUrl}/${order.id}`, order).pipe(
            map(res => res.data),
            tap(() => this.refreshOrders())
        );
    }

    confirmOrder(id: number): Observable<Order> {
        return this.http.patch<ApiResponse<Order>>(`${this.apiUrl}/${id}/confirm`, {}).pipe(
            map(res => res.data),
            tap(() => this.refreshOrders())
        );
    }

    updateStatus(id: number, status: OrderStatus): Observable<Order> {
        return this.http.patch<ApiResponse<Order>>(`${this.apiUrl}/${id}/status`, null, {
            params: { status }
        }).pipe(
            map(res => res.data),
            tap(() => this.refreshOrders())
        );
    }

    cancelOrder(id: number): Observable<Order> {
        return this.http.patch<ApiResponse<Order>>(`${this.apiUrl}/${id}/cancel`, {}).pipe(
            map(res => res.data),
            tap(() => this.refreshOrders())
        );
    }

    deleteOrder(id: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined),
            tap(() => this.refreshOrders())
        );
    }
}
