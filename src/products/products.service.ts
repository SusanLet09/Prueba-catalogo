import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DummyJsonService } from './dummyjson.service';
import { ProductDto } from './product.dto';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly dummyJsonService: DummyJsonService,
    private readonly configService: ConfigService,
  ) {}

  async getProducts(filters?: {
    brand?: string;
    category?: string;
    onlyLowStock?: boolean;
  }): Promise<{ products: ProductDto[]; total: number; filtered: number }> {
    const rawProducts = await this.dummyJsonService.fetchProducts();

    let products = rawProducts
      .map((p) => this.transform(p))
      .filter(Boolean) as ProductDto[];

    if (filters?.brand) {
      products = products.filter((p) =>
        p.brand.toLowerCase().includes(filters.brand.toLowerCase()),
      );
    }
    if (filters?.category) {
      products = products.filter((p) =>
        p.category.toLowerCase().includes(filters.category.toLowerCase()),
      );
    }
    if (filters?.onlyLowStock) {
      products = products.filter((p) => p.isLowStock);
    }

    products.sort((a, b) => b.finalPrice - a.finalPrice);

    return {
      products,
      total: rawProducts.length,
      filtered: products.length,
    };
  }

  private transform(raw: any): ProductDto | null {
    const { id, title, price, stock, brand, category } = raw;


    if (!id || !title || price == null || stock == null) {
      this.logger.warn(`Producto omitido por datos incompletos: id=${id}`);
      return null;
    }

    const taxRate = this.configService.get<number>('app.taxRate');
    const threshold = this.configService.get<number>('app.lowStockThreshold');

    const finalPrice = parseFloat((price * (1 + taxRate)).toFixed(2));
    const isLowStock = stock < threshold;

    const availability =
      stock === 0 ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock';

    return {
      id,
      title,
      brand: brand || 'Unknown',
      category: category || 'Uncategorized',
      originalPrice: price,
      finalPrice,
      taxApplied: `${(taxRate * 100).toFixed(0)}%`,
      stock,
      isLowStock,
      availability,
    };
  }
}
