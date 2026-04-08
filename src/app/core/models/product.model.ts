export interface Product {
  id?: number;
  name: string;
  description: string;
  sku: string;
  price: number;
  categoryId: number;
  categoryName?: string;
  active: boolean;
  featured: boolean;
  stockQuantity?: number;
  imageUrl?: string;
  discountPercent?: number;  // ✅ added
}