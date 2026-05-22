import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class DummyJsonService {
  private readonly logger = new Logger(DummyJsonService.name);
  private cache: { data: any[]; expiresAt: number } | null = null;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async fetchProducts(): Promise<any[]> {
    const ttl = this.configService.get<number>('app.cacheTtlSeconds') * 1000;

    if (this.cache && Date.now() < this.cache.expiresAt) {
      this.logger.log('Returning cached products');
      return this.cache.data;
    }

    const baseUrl = this.configService.get<string>('app.dummyJsonBaseUrl');
    const query = this.configService.get<string>('app.searchQuery');
    const url = `${baseUrl}/products/search`;

    this.logger.log(`Fetching products from ${url}?q=${query}`);

    const response = await firstValueFrom(
      this.httpService.get(url, {
        params: { q: query },
        timeout: 6000,
      }),
    );

    const products = response?.data?.products;

    if (!Array.isArray(products)) {
      throw new Error('La API externa devolvió un formato inesperado');
    }

    this.cache = { data: products, expiresAt: Date.now() + ttl };
    this.logger.log(`Fetched ${products.length} products, cached for ${ttl / 1000}s`);

    return products;
  }
}
