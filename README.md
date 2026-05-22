# Catalog API — DGL LATAM Challenge

Microservicio construido con **NestJS + TypeScript** que consume el catálogo de DummyJSON, aplica transformaciones y reglas de negocio, y expone un endpoint propio con filtros opcionales y caché en memoria.

---

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/products` | Catálogo completo transformado |
| GET | `/api/products?brand=Apple` | Filtrar por marca |
| GET | `/api/products?category=smartphones` | Filtrar por categoría |
| GET | `/api/products?lowStock=true` | Solo productos con stock bajo |
| GET | `/health` | Estado del servicio |

### Ejemplo de respuesta

```json
{
  "success": true,
  "total": 23,
  "filtered": 23,
  "timestamp": "2025-05-20T16:00:00.000Z",
  "products": [
    {
      "id": 123,
      "title": "iPhone 13 Pro",
      "brand": "Apple",
      "category": "smartphones",
      "originalPrice": 1099.99,
      "finalPrice": 1275.99,
      "taxApplied": "16%",
      "stock": 56,
      "isLowStock": false,
      "availability": "In Stock"
    }
  ]
}
```

---

## Variables de entorno

```env
PORT=3000
DUMMYJSON_BASE_URL=https://dummyjson.com
SEARCH_QUERY=phone
TAX_RATE=0.16
LOW_STOCK_THRESHOLD=10
CACHE_TTL_SECONDS=60
```

---

## Ejecución local

### Requisitos
- Node.js 18+

```bash
git clone <repo-url>
cd catalog-api
npm install
cp .env.example .env
npm run dev
```

Servidor disponible en `http://localhost:3000`

---

## Ejecución con Docker

```bash
docker-compose up --build

# En segundo plano
docker-compose up -d --build

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

---

## Arquitectura

```
src/
├── config/
│   └── app.config.ts          # Variables de entorno centralizadas
├── products/
│   ├── product.dto.ts          # Tipado del producto transformado
│   ├── dummyjson.service.ts    # Consumo de API externa + caché
│   ├── products.service.ts     # Transformación y lógica de negocio
│   ├── products.controller.ts  # Endpoints y manejo de errores HTTP
│   └── products.module.ts      # Módulo NestJS
├── app.module.ts               # Módulo raíz
└── main.ts                     # Bootstrap
```

---

## Lógica de negocio

| Regla | Detalle |
|-------|---------|
| Precio final | `originalPrice × (1 + TAX_RATE)` |
| isLowStock | `true` si `stock < LOW_STOCK_THRESHOLD` |
| availability | `Out of Stock` / `Low Stock` / `In Stock` |
| Orden | Por `finalPrice` descendente |
| Caché | Respuestas cacheadas `CACHE_TTL_SECONDS` segundos |
| Datos incompletos | Productos sin id/title/price/stock son descartados con log de advertencia |

---

## Manejo de errores

| Escenario | HTTP | Código |
|-----------|------|--------|
| API externa caída / timeout | 503 | `EXTERNAL_SERVICE_UNAVAILABLE` |
| API externa responde con error | 502 | `EXTERNAL_API_ERROR` |
| Error interno | 500 | `INTERNAL_ERROR` |
