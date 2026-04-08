export interface PurchaseItem {
    id?: number;
    productId: number;
    productName?: string;
    productSku?: string;
    quantity: number;
    unitPrice: number;
    totalPrice?: number;
}

export interface Purchase {
    id?: number;
    purchaseNumber?: string;
    supplierName: string;
    supplierContact?: string;
    purchaseDate?: string;
    totalAmount: number;
    status?: string;
    notes?: string;
    purchaseItems: PurchaseItem[];
}
