import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Product } from '../models/product.model';
import { ApiResponse } from '../models/api-response.model';
import { PageResponse } from '../models/page-response.model';
import { map, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://tuktak-backend.onrender.com/api/products';

  private productsSignal = signal<Product[]>([]);

  constructor() {
    this.refreshProducts();
  }

  refreshProducts() {
    this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/all`).subscribe(response => {
      if (response.success) {
        this.productsSignal.set(response.data);
      }
    });
  }

  getProducts() {
    return this.productsSignal;
  }

  getProductsPaginated(page = 0, size = 10, sortBy = 'id', sortDir = 'asc'): Observable<PageResponse<Product>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.http.get<ApiResponse<PageResponse<Product>>>(this.apiUrl, { params })
      .pipe(map(res => res.data));
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<ApiResponse<Product>>(`${this.apiUrl}/${id}`)
      .pipe(map(res => res.data));
  }

  addProduct(product: Product): Observable<Product> {
    return this.http.post<ApiResponse<Product>>(this.apiUrl, product).pipe(
      map(res => res.data),
      tap(() => this.refreshProducts())
    );
  }

  updateProduct(product: Product): Observable<Product> {
    return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${product.id}`, product).pipe(
      map(res => res.data),
      tap(() => this.refreshProducts())
    );
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
      map(() => undefined),
      tap(() => this.refreshProducts())
    );
  }

  deactivateProduct(id: number): Observable<void> {
    return this.http.patch<ApiResponse<void>>(`${this.apiUrl}/${id}/deactivate`, {}).pipe(
      map(() => undefined),
      tap(() => this.refreshProducts())
    );
  }

  searchProducts(keyword: string): Observable<PageResponse<Product>> {
    return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.apiUrl}/search`, {
      params: new HttpParams().set('keyword', keyword)
    }).pipe(map(res => res.data));
  }
}