# ⚡ Руководство по производительности CRM

## 🎯 Оптимизация производительности

### Frontend оптимизация
- **Code Splitting** - разделение кода на чанки
- **Image Optimization** - оптимизация изображений
- **Virtual Scrolling** - виртуализация больших списков
- **Lazy Loading** - ленивая загрузка компонентов

### Backend оптимизация
- **Caching Strategy** - стратегия кеширования
- **Database Query Optimization** - оптимизация запросов к БД
- **Connection Pooling** - пул соединений
- **Background Jobs** - фоновые задачи

## 🚀 Frontend оптимизация

### Code Splitting
```typescript
// Динамический импорт компонентов
const ContactForm = dynamic(() => import('@/components/ContactForm'), {
  loading: () => <div>Loading...</div>,
  ssr: false,
});

// Разделение по маршрутам
const ContactsPage = lazy(() => import('@/app/contacts/page'));
const DealsPage = lazy(() => import('@/app/deals/page'));
```

### Image Optimization
```typescript
// Next.js Image компонент
import Image from 'next/image';

<Image
  src="/avatar.jpg"
  alt="User Avatar"
  width={100}
  height={100}
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
  priority={false}
/>
```

### Virtual Scrolling
```typescript
// Виртуализация больших списков
import { FixedSizeList as List } from 'react-window';

const VirtualizedContacts = ({ contacts }) => (
  <List
    height={600}
    itemCount={contacts.length}
    itemSize={80}
    itemData={contacts}
  >
    {({ index, style, data }) => (
      <div style={style}>
        <ContactCard contact={data[index]} />
      </div>
    )}
  </List>
);
```

## ⚡ Backend оптимизация

### Caching Strategy
```typescript
// Redis кеширование
import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ContactsService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async findAll(filters: any) {
    const cacheKey = `contacts:${JSON.stringify(filters)}`;
    
    // Пытаемся получить из кеша
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Если нет в кеше, получаем из БД
    const contacts = await this.prisma.contact.findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
    });

    // Сохраняем в кеш на 5 минут
    await this.redis.setex(cacheKey, 300, JSON.stringify(contacts));
    
    return contacts;
  }
}
```

### Database Query Optimization
```typescript
// Оптимизация запросов с Prisma
export class ContactsService {
  async findAll(filters: any) {
    // Используем include для загрузки связанных данных
    const contacts = await this.prisma.contact.findMany({
      where: filters,
      include: {
        deals: {
          select: { id: true, title: true, value: true },
          take: 5, // Ограничиваем количество
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50, // Пагинация
    });

    return contacts;
  }

  async searchContacts(query: string) {
    // Используем индексы для поиска
    return this.prisma.contact.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 20,
    });
  }
}
```

## 🗄️ Database оптимизация

### Индексы
```sql
-- Создание индексов для часто используемых полей
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_contacts_status ON contacts(status);
CREATE INDEX idx_contacts_created_at ON contacts(created_at);
CREATE INDEX idx_deals_pipeline_stage ON deals(pipeline, stage);
CREATE INDEX idx_calls_user_id_created_at ON calls(user_id, created_at);

-- Составные индексы для сложных запросов
CREATE INDEX idx_contacts_search ON contacts(name, email, status);
CREATE INDEX idx_deals_value_status ON deals(value, status);
```

### Query Optimization
```typescript
// Избегаем N+1 проблем
async getContactsWithDeals() {
  // ❌ Плохо - N+1 запросов
  const contacts = await this.prisma.contact.findMany();
  for (const contact of contacts) {
    contact.deals = await this.prisma.deal.findMany({
      where: { contactId: contact.id },
    });
  }

  // ✅ Хорошо - один запрос с join
  return this.prisma.contact.findMany({
    include: {
      deals: true,
    },
  });
}

// Используем агрегацию вместо загрузки всех данных
async getContactsStats() {
  return this.prisma.contact.groupBy({
    by: ['status'],
    _count: { id: true },
    _sum: { deals: { _sum: { value: true } } },
  });
}
```

## 📊 Performance Monitoring

### Метрики производительности
```typescript
// Сбор метрик производительности
export class PerformanceService {
  private readonly responseTimeHistogram = new Histogram({
    name: 'api_response_time_seconds',
    help: 'API response time in seconds',
    labelNames: ['endpoint', 'method'],
    buckets: [0.1, 0.5, 1, 2, 5],
  });

  recordResponseTime(endpoint: string, method: string, duration: number) {
    this.responseTimeHistogram.observe({ endpoint, method }, duration);
  }

  async getPerformanceStats() {
    const stats = await this.prisma.performanceLog.groupBy({
      by: ['type'],
      _avg: { duration: true },
      _max: { duration: true },
      _count: { id: true },
    });

    return stats.map(stat => ({
      type: stat.type,
      avgDuration: stat._avg.duration,
      maxDuration: stat._max.duration,
      count: stat._count.id,
    }));
  }
}
```

### Health Checks
```typescript
// Проверка производительности системы
export class PerformanceHealthIndicator implements HealthIndicator {
  async isHealthy(key: string) {
    try {
      // Проверяем время ответа БД
      const startTime = Date.now();
      await this.prisma.$queryRaw`SELECT 1`;
      const dbResponseTime = Date.now() - startTime;

      // Проверяем использование памяти
      const memoryUsage = process.memoryUsage();
      const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;

      const isHealthy = dbResponseTime < 100 && memoryUsagePercent < 80;

      return {
        [key]: {
          status: isHealthy ? 'up' : 'down',
          details: {
            dbResponseTime: `${dbResponseTime}ms`,
            memoryUsage: `${memoryUsagePercent.toFixed(2)}%`,
            uptime: process.uptime(),
          },
        },
      };
    } catch (error) {
      return {
        [key]: {
          status: 'down',
          details: { error: error.message },
        },
      };
    }
  }
}
```

## 🔧 Оптимизация сборки

### Webpack оптимизация
```javascript
// next.config.js
const nextConfig = {
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['@radix-ui/react-icons', 'lucide-react'],
  },
  webpack: (config, { dev, isServer }) => {
    if (!dev && !isServer) {
      // Оптимизация для продакшна
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
          },
        },
      };
    }
    return config;
  },
};
```

### Bundle анализа
```bash
# Анализ размера бандла
pnpm add -D @next/bundle-analyzer

# В next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(nextConfig);

# Запуск анализа
ANALYZE=true pnpm build
```

## 📋 Чек-лист производительности

### Frontend
- [ ] Code splitting настроен
- [ ] Images оптимизированы
- [ ] Lazy loading реализован
- [ ] Bundle size проанализирован
- [ ] Virtual scrolling для больших списков

### Backend
- [ ] Caching strategy настроена
- [ ] Database индексы созданы
- [ ] N+1 проблемы устранены
- [ ] Connection pooling настроен
- [ ] Background jobs реализованы

### Monitoring
- [ ] Performance метрики собираются
- [ ] Health checks настроены
- [ ] Slow queries логируются
- [ ] Memory usage отслеживается
- [ ] Response time мониторится

---

**🎯 Цель**: Обеспечение высокой производительности системы для лучшего пользовательского опыта
