# 📊 Руководство по мониторингу CRM

## 🎯 Архитектура мониторинга

### Компоненты системы
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │    │   (NestJS)      │    │   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Prometheus    │
                    │   (Metrics)     │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │     Grafana     │
                    │   (Dashboards)  │
                    └─────────────────┘
```

## 📝 Логирование

### Frontend логирование
```typescript
// lib/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data);
  },
};

// Использование
logger.info('User logged in', { userId: user.id });
logger.error('API request failed', error);
```

### Backend логирование (Pino)
```typescript
// main.ts
import { Logger } from '@nestjs/common';

const logger = new Logger('Bootstrap');

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    await app.listen(3000);
    logger.log('Application started on port 3000');
  } catch (error) {
    logger.error('Failed to start application', error);
    process.exit(1);
  }
}
```

### Структурированные логи
```typescript
// common/interceptors/logging.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, ip, userAgent } = request;
    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - startTime;
        console.log({
          timestamp: new Date().toISOString(),
          method,
          url,
          ip,
          userAgent,
          responseTime: `${responseTime}ms`,
          userId: request.user?.id,
        });
      }),
    );
  }
}
```

## 📊 Метрики

### Prometheus метрики
```typescript
// common/metrics/metrics.service.ts
import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Gauge } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly httpRequestsTotal = new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status'],
  });

  private readonly httpRequestDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route'],
  });

  private readonly activeUsers = new Gauge({
    name: 'active_users_total',
    help: 'Total number of active users',
  });

  recordHttpRequest(method: string, route: string, status: number) {
    this.httpRequestsTotal.inc({ method, route, status });
  }

  recordHttpRequestDuration(method: string, route: string, duration: number) {
    this.httpRequestDuration.observe({ method, route }, duration);
  }

  setActiveUsers(count: number) {
    this.activeUsers.set(count);
  }
}
```

### Бизнес метрики
```typescript
// contacts/contacts.service.ts
import { MetricsService } from '../common/metrics/metrics.service';

@Injectable()
export class ContactsService {
  constructor(
    private prisma: PrismaService,
    private metrics: MetricsService,
  ) {}

  async create(createContactDto: CreateContactDto) {
    const startTime = Date.now();
    
    try {
      const contact = await this.prisma.contact.create({
        data: createContactDto,
      });

      // Записываем метрику успешного создания
      this.metrics.recordContactCreation('success');
      
      return contact;
    } catch (error) {
      // Записываем метрику ошибки
      this.metrics.recordContactCreation('error');
      throw error;
    } finally {
      // Записываем время выполнения
      const duration = Date.now() - startTime;
      this.metrics.recordContactOperationDuration('create', duration);
    }
  }
}
```

### Метрики interceptor
```typescript
// common/interceptors/metrics.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private metrics: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, route } = request;
    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        const status = context.switchToHttp().getResponse().statusCode;

        this.metrics.recordHttpRequest(method, route, status);
        this.metrics.recordHttpRequestDuration(method, route, duration / 1000);
      }),
    );
  }
}
```

## 🏥 Health Checks

### Health check endpoints
```typescript
// health/health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
      () => this.db.query('SELECT 1'),
    ]);
  }
}
```

### Health check middleware
```typescript
// common/middleware/health-check.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class HealthCheckMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (req.path === '/health') {
      // Быстрая проверка без логирования
      return next();
    }

    // Проверяем здоровье системы перед обработкой запроса
    if (req.path !== '/health') {
      // Здесь можно добавить проверки
      // Например, проверка подключения к БД
    }

    next();
  }
}
```

## 📈 Grafana дашборды

### Overview Dashboard
```json
{
  "dashboard": {
    "title": "CRM Overview",
    "panels": [
      {
        "title": "HTTP Requests",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{route}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Active Users",
        "type": "stat",
        "targets": [
          {
            "expr": "active_users_total"
          }
        ]
      }
    ]
  }
}
```

### Business Dashboard
```json
{
  "dashboard": {
    "title": "Business Metrics",
    "panels": [
      {
        "title": "Contacts Created",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(contacts_created_total[1h])",
            "legendFormat": "contacts/hour"
          }
        ]
      },
      {
        "title": "Deals Pipeline",
        "type": "piechart",
        "targets": [
          {
            "expr": "deals_by_status_total",
            "legendFormat": "{{status}}"
          }
        ]
      },
      {
        "title": "Call Success Rate",
        "type": "gauge",
        "targets": [
          {
            "expr": "rate(calls_successful_total[1h]) / rate(calls_total[1h]) * 100"
          }
        ]
      }
    ]
  }
}
```

## 🚨 Алерты

### Prometheus правила
```yaml
# prometheus/rules/alerts.yml
groups:
  - name: CRM Alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value }} errors per second"

      - alert: SlowResponseTime
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Slow response time detected"
          description: "95th percentile response time is {{ $value }}s"

      - alert: DatabaseDown
        expr: up{job="postgres"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Database is down"
          description: "PostgreSQL instance is not responding"
```

### Alertmanager конфигурация
```yaml
# alertmanager/config.yml
global:
  smtp_smarthost: 'localhost:587'
  smtp_from: 'alerts@crm.com'

route:
  group_by: ['alertname']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: 'team-crm'

receivers:
  - name: 'team-crm'
    email_configs:
      - to: 'team@crm.com'
        send_resolved: true
    slack_configs:
      - api_url: 'https://hooks.slack.com/services/...'
        channel: '#crm-alerts'
        send_resolved: true
```

## 📋 Event Logging

### Аудит события
```typescript
// common/services/audit.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async logEvent(data: {
    userId: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: any;
    ip?: string;
    userAgent?: string;
  }) {
    return this.prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        details: data.details,
        ip: data.ip,
        userAgent: data.userAgent,
        timestamp: new Date(),
      },
    });
  }
}
```

### Безопасность события
```typescript
// common/services/security-events.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class SecurityEventsService {
  async logSecurityEvent(event: {
    type: 'login_failed' | 'permission_denied' | 'suspicious_activity';
    userId?: string;
    ip: string;
    userAgent: string;
    details: any;
  }) {
    console.log('SECURITY EVENT:', {
      timestamp: new Date().toISOString(),
      ...event,
    });

    // Отправляем в систему мониторинга безопасности
    if (event.type === 'suspicious_activity') {
      await this.sendSecurityAlert(event);
    }
  }

  private async sendSecurityAlert(event: any) {
    // Отправка уведомления в Slack/Email
    console.log('SECURITY ALERT SENT:', event);
  }
}
```

## 📊 Логи производительности

### Performance logging
```typescript
// common/interceptors/performance.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const startTime = process.hrtime();

    return next.handle().pipe(
      tap(() => {
        const [seconds, nanoseconds] = process.hrtime(startTime);
        const duration = seconds * 1000 + nanoseconds / 1000000;

        if (duration > 1000) { // Логируем медленные запросы
          console.log('SLOW REQUEST:', {
            method,
            url,
            duration: `${duration.toFixed(2)}ms`,
            timestamp: new Date().toISOString(),
          });
        }
      }),
    );
  }
}
```

## 🔍 Анализ логов

### Логирование запросов
```typescript
// common/middleware/request-logging.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const logData = {
        timestamp: new Date().toISOString(),
        method: req.method,
        url: req.url,
        status: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id,
        requestSize: req.headers['content-length'] || 0,
        responseSize: res.get('content-length') || 0,
      };

      console.log('REQUEST:', logData);
    });

    next();
  }
}
```

## 📋 Чек-лист мониторинга

### Настройка
- [ ] Prometheus установлен и настроен
- [ ] Grafana установлен и настроен
- [ ] Метрики собираются со всех сервисов
- [ ] Health checks настроены
- [ ] Алерты настроены

### Дашборды
- [ ] Overview dashboard создан
- [ ] Business metrics dashboard создан
- [ ] Error tracking dashboard создан
- [ ] Performance dashboard создан

### Логирование
- [ ] Структурированные логи настроены
- [ ] Логи отправляются в центральную систему
- [ ] Retention policy настроен
- [ ] Log rotation настроен

### Алерты
- [ ] Критические алерты настроены
- [ ] Warning алерты настроены
- [ ] Уведомления отправляются в нужные каналы
- [ ] Escalation policy настроен

---

**🎯 Цель**: Обеспечение видимости системы и быстрого реагирования на проблемы
