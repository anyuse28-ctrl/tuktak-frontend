export interface Stock {
    id?: number;
    productId: number;
    productName?: string;
    productSku?: string;
    quantityAvailable: number;
    minStockLevel?: number;
    maxStockLevel?: number;
    reorderPoint?: number;
}
