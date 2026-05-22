import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  dummyJsonBaseUrl: process.env.DUMMYJSON_BASE_URL || 'https://dummyjson.com',
  searchQuery: process.env.SEARCH_QUERY || 'phone',
  taxRate: parseFloat(process.env.TAX_RATE) || 0.16,
  lowStockThreshold: parseInt(process.env.LOW_STOCK_THRESHOLD, 10) || 10,
  cacheTtlSeconds: parseInt(process.env.CACHE_TTL_SECONDS, 10) || 60,
}));
