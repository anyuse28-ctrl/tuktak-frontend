import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Category } from '../models/category.model';
import { ApiResponse } from '../models/api-response.model';
import { map, Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CategoryService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'https://tuktak-backend.onrender.com/api/categories';

    private categoriesSignal = signal<Category[]>([]);

    constructor() {
        this.refreshCategories();
    }

    refreshCategories() {
        this.http.get<ApiResponse<Category[]>>(this.apiUrl).subscribe(response => {
            if (response.success) {
                this.categoriesSignal.set(response.data);
            }
        });
    }

    getCategories() {
        return this.categoriesSignal;
    }

    getCategoryById(id: number): Observable<Category> {
        return this.http.get<ApiResponse<Category>>(`${this.apiUrl}/${id}`)
            .pipe(map(res => res.data));
    }

    addCategory(category: Category): Observable<Category> {
        return this.http.post<ApiResponse<Category>>(this.apiUrl, category).pipe(
            map(res => res.data),
            tap(() => this.refreshCategories())
        );
    }

    updateCategory(category: Category): Observable<Category> {
        return this.http.put<ApiResponse<Category>>(`${this.apiUrl}/${category.id}`, category).pipe(
            map(res => res.data),
            tap(() => this.refreshCategories())
        );
    }

    deleteCategory(id: number): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined),
            tap(() => this.refreshCategories())
        );
    }
}
