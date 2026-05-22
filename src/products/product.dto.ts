export class ProductDto {
  id: number;
  title: string;
  brand: string;
  category: string;
  originalPrice: number;
  finalPrice: number;
  taxApplied: string;
  stock: number;
  isLowStock: boolean;
  availability: 'In Stock' | 'Low Stock' | 'Out of Stock';
}
