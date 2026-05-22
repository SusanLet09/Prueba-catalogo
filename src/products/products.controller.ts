import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('api/products')
export class ProductsController {
  private readonly logger = new Logger(ProductsController.name);

  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async getProducts(
    @Query('brand') brand?: string,
    @Query('category') category?: string,
    @Query('lowStock') lowStock?: string,
  ) {
    try {
      const onlyLowStock = lowStock === 'true';
      const result = await this.productsService.getProducts({
        brand,
        category,
        onlyLowStock,
      });

      return {
        success: true,
        ...result,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Error al obtener productos: ${error.message}`);

      if (
        error.code === 'ECONNABORTED' ||
        error.code === 'ECONNREFUSED' ||
        error.code === 'ENOTFOUND' ||
        error.message?.includes('timeout')
      ) {
        throw new HttpException(
          {
            success: false,
            message: 'El servicio externo no está disponible. Intenta más tarde.',
            code: 'EXTERNAL_SERVICE_UNAVAILABLE',
          },
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }

      if (error.response?.status) {
        throw new HttpException(
          {
            success: false,
            message: `Error de la API externa: HTTP ${error.response.status}`,
            code: 'EXTERNAL_API_ERROR',
          },
          HttpStatus.BAD_GATEWAY,
        );
      }

      throw new HttpException(
        {
          success: false,
          message: 'Error interno del servidor',
          code: 'INTERNAL_ERROR',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
