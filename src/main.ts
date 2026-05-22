import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);


  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
  console.log(`📦 Productos: http://localhost:${port}/api/products`);
  console.log(`🔍 Filtros disponibles:`);
  console.log(`   ?brand=Apple`);
  console.log(`   ?category=smartphones`);
  console.log(`   ?lowStock=true`);
}

bootstrap();
