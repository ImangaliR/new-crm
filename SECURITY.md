# 🔒 Руководство по безопасности CRM

## 🎯 Уровни безопасности

### 1. Аутентификация (Authentication)
- **JWT токены** с коротким временем жизни
- **Refresh токены** для продления сессии
- **2FA** для администраторов
- **Rate limiting** для предотвращения брутфорса

### 2. Авторизация (Authorization)
- **RBAC** (Role-Based Access Control)
- **Resource-based** авторизация
- **API endpoint** защита
- **Middleware** для проверки прав

### 3. Защита данных
- **HTTPS/TLS** для всех соединений
- **Шифрование** чувствительных данных
- **Валидация** всех входных данных
- **SQL injection** защита

## 🔑 JWT реализация

### Структура токенов
```typescript
// auth/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    return {
      userId: payload.sub,
      email: payload.email,
      roles: payload.roles,
    };
  }
}
```

### Создание токенов
```typescript
// auth/auth.service.ts
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(password, user.password)) {
      return user;
    }
    return null;
  }

  async login(user: any) {
    const payload = {
      email: user.email,
      sub: user.id,
      roles: user.roles,
    };

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
    };
  }
}
```

## 🛡️ Guards и декораторы

### JWT Guard
```typescript
// auth/jwt-auth.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}
```

### Roles Guard
```typescript
// auth/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}
```

### Декораторы
```typescript
// auth/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

// auth/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```

## 🔐 Использование в контроллерах

### Защищенные endpoints
```typescript
// contacts/contacts.controller.ts
import { Controller, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('contacts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContactsController {
  @Get()
  @Roles('admin', 'manager')
  async findAll() {
    return this.contactsService.findAll();
  }

  @Post()
  @Roles('admin', 'manager')
  async create(@Body() createContactDto: CreateContactDto) {
    return this.contactsService.create(createContactDto);
  }

  @Delete(':id')
  @Roles('admin')
  async remove(@Param('id') id: string) {
    return this.contactsService.remove(id);
  }
}
```

## 🚫 Rate Limiting

### Throttler настройка
```typescript
// app.module.ts
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60000, // 1 минута
      limit: 100, // 100 запросов
    }]),
  ],
})
export class AppModule {}
```

### Применение к endpoints
```typescript
// contacts/contacts.controller.ts
import { Throttle } from '@nestjs/throttler';

@Controller('contacts')
export class ContactsController {
  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login() {
    // Максимум 5 попыток входа в минуту
  }
}
```

## 🌐 CORS настройка

### Основная конфигурация
```typescript
// main.ts
import { NestFactory } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.listen(3000);
}
```

## ✅ Валидация входных данных

### DTO валидация
```typescript
// contacts/dto/create-contact.dto.ts
import { IsString, IsEmail, IsOptional, IsPhoneNumber } from 'class-validator';

export class CreateContactDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsPhoneNumber('KZ')
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
```

### Validation Pipe
```typescript
// main.ts
import { ValidationPipe } from '@nestjs/common';

app.useGlobalPipes(new ValidationPipe({
  whitelist: true, // Убирает неопределенные поля
  forbidNonWhitelisted: true, // Запрещает неопределенные поля
  transform: true, // Автоматическое преобразование типов
}));
```

## 🗄️ SQL Injection защита

### Prisma ORM
```typescript
// contacts/contacts.service.ts
export class ContactsService {
  async findAll(filters: FindContactsDto) {
    // Prisma автоматически защищает от SQL injection
    return this.prisma.contact.findMany({
      where: {
        name: filters.name ? { contains: filters.name, mode: 'insensitive' } : undefined,
        status: filters.status,
        createdAt: filters.createdAfter ? { gte: filters.createdAfter } : undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
```

### Raw SQL (если необходимо)
```typescript
// Если нужно использовать raw SQL
async findWithRawSQL(searchTerm: string) {
  return this.prisma.$queryRaw`
    SELECT * FROM contacts 
    WHERE name ILIKE ${`%${searchTerm}%`}
    ORDER BY created_at DESC
  `;
}
```

## 🔒 Шифрование паролей

### Хеширование
```typescript
// users/users.service.ts
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
    
    return this.prisma.user.create({
      data: {
        ...createUserDto,
        password: hashedPassword,
      },
    });
  }

  async validatePassword(password: string, hashedPassword: string) {
    return bcrypt.compare(password, hashedPassword);
  }
}
```

## 📝 Аудит логирование

### Аудит middleware
```typescript
// common/middleware/audit.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class AuditMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const auditLog = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      userId: req.user?.id,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    };

    // Логируем в файл или БД
    console.log('AUDIT:', auditLog);
    
    next();
  }
}
```

### Применение middleware
```typescript
// app.module.ts
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuditMiddleware)
      .forRoutes('*');
  }
}
```

## 🛡️ Security Headers

### Helmet middleware
```typescript
// main.ts
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
```

## 🧪 Тестирование безопасности

### Тесты аутентификации
```typescript
// auth/auth.service.spec.ts
describe('AuthService', () => {
  it('should not expose password in response', async () => {
    const user = await service.login(mockUser);
    
    expect(user).not.toHaveProperty('password');
    expect(user.access_token).toBeDefined();
  });

  it('should hash password before saving', async () => {
    const createUserDto = { email: 'test@example.com', password: 'password123' };
    const user = await service.create(createUserDto);
    
    expect(user.password).not.toBe('password123');
    expect(user.password).toMatch(/^\$2[aby]\$\d{1,2}\$[./A-Za-z0-9]{53}$/);
  });
});
```

### Тесты авторизации
```typescript
// contacts/contacts.controller.spec.ts
describe('ContactsController', () => {
  it('should require authentication for protected routes', async () => {
    const response = await request(app.getHttpServer())
      .get('/contacts')
      .expect(401);
  });

  it('should require proper role for admin routes', async () => {
    const token = generateToken({ roles: ['user'] });
    
    const response = await request(app.getHttpServer())
      .delete('/contacts/1')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });
});
```

### Тесты заголовков
```typescript
// security/headers.spec.ts
describe('Security Headers', () => {
  it('should include security headers', async () => {
    const response = await request(app.getHttpServer())
      .get('/')
      .expect(200);

    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-xss-protection']).toBe('1; mode=block');
  });
});
```

## 📋 Чек-лист безопасности

### Перед деплоем
- [ ] JWT_SECRET установлен и сложный
- [ ] HTTPS настроен
- [ ] CORS ограничен нужными доменами
- [ ] Rate limiting настроен
- [ ] Helmet middleware подключен
- [ ] Валидация DTO настроена

### Регулярные проверки
- [ ] Аудит логи проверены
- [ ] JWT токены имеют короткое время жизни
- [ ] Пароли хешируются с солью
- [ ] SQL injection защита работает
- [ ] XSS защита настроена
- [ ] CSRF защита настроена

---

**🎯 Цель**: Обеспечение безопасности системы и защита данных пользователей
