# 🧪 Руководство по тестированию CRM

## 🎯 Стратегия тестирования

Мы используем **пирамиду тестирования** для обеспечения качества:
- **Unit тесты** (70%) - быстрые, изолированные
- **Integration тесты** (20%) - проверка взаимодействия модулей
- **E2E тесты** (10%) - проверка пользовательских сценариев

## 🛠️ Инструменты тестирования

### Frontend
- **Jest** - тестовый runner
- **React Testing Library** - тестирование компонентов
- **MSW** - мокирование API
- **@testing-library/jest-dom** - дополнительные matchers

### Backend
- **Jest** - тестовый runner
- **Supertest** - тестирование HTTP endpoints
- **@nestjs/testing** - тестирование NestJS модулей

### E2E
- **Playwright** - кроссбраузерное тестирование

## 🚀 Настройка тестирования

### Установка зависимостей
```bash
# Frontend
cd apps/web
pnpm add -D jest @testing-library/react @testing-library/jest-dom msw

# Backend
cd ../api
pnpm add -D jest @nestjs/testing supertest
```

### Конфигурация Jest
```javascript
// apps/web/jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
  ],
};
```

## 📝 Unit тесты

### Frontend компоненты
```typescript
// components/ContactCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ContactCard } from './ContactCard';

const mockContact = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  phone: '+1234567890',
  status: 'active'
};

const mockProps = {
  contact: mockContact,
  onEdit: jest.fn(),
  onDelete: jest.fn(),
};

describe('ContactCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders contact information correctly', () => {
    render(<ContactCard {...mockProps} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('+1234567890')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    render(<ContactCard {...mockProps} />);
    
    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);
    
    expect(mockProps.onEdit).toHaveBeenCalledWith(mockContact);
  });

  it('calls onDelete when delete button is clicked', () => {
    render(<ContactCard {...mockProps} />);
    
    const deleteButton = screen.getByRole('button', { name: /delete/i });
    fireEvent.click(deleteButton);
    
    expect(mockProps.onDelete).toHaveBeenCalledWith(mockContact.id);
  });

  it('displays correct status badge', () => {
    render(<ContactCard {...mockProps} />);
    
    const statusBadge = screen.getByText('active');
    expect(statusBadge).toHaveClass('bg-green-100', 'text-green-800');
  });
});
```

### Backend сервисы
```typescript
// contacts/contacts.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ContactsService } from './contacts.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ContactsService', () => {
  let service: ContactsService;
  let prisma: PrismaService;

  const mockContact = {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactsService,
        {
          provide: PrismaService,
          useValue: {
            contact: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ContactsService>(ContactsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of contacts', async () => {
      jest.spyOn(prisma.contact, 'findMany').mockResolvedValue([mockContact]);

      const result = await service.findAll({});
      expect(result).toEqual([mockContact]);
      expect(prisma.contact.findMany).toHaveBeenCalled();
    });

    it('should apply filters correctly', async () => {
      const filters = { status: 'active' };
      jest.spyOn(prisma.contact, 'findMany').mockResolvedValue([mockContact]);

      await service.findAll(filters);
      expect(prisma.contact.findMany).toHaveBeenCalledWith({
        where: filters,
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('create', () => {
    it('should create a new contact', async () => {
      const createDto = { name: 'Jane Doe', email: 'jane@example.com' };
      jest.spyOn(prisma.contact, 'create').mockResolvedValue(mockContact);

      const result = await service.create(createDto);
      expect(result).toEqual(mockContact);
      expect(prisma.contact.create).toHaveBeenCalledWith({
        data: createDto,
      });
    });
  });
});
```

## 🔗 Integration тесты

### API endpoints
```typescript
// contacts/contacts.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';

describe('ContactsController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/contacts (GET)', () => {
    it('should return contacts list', () => {
      return request(app.getHttpServer())
        .get('/contacts')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('should apply query filters', () => {
      return request(app.getHttpServer())
        .get('/contacts?status=active')
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeDefined();
        });
    });
  });

  describe('/contacts (POST)', () => {
    it('should create new contact', () => {
      const contactData = {
        name: 'Test User',
        email: 'test@example.com',
      };

      return request(app.getHttpServer())
        .post('/contacts')
        .send(contactData)
        .expect(201)
        .expect((res) => {
          expect(res.body.name).toBe(contactData.name);
          expect(res.body.email).toBe(contactData.email);
        });
    });

    it('should validate required fields', () => {
      return request(app.getHttpServer())
        .post('/contacts')
        .send({})
        .expect(400);
    });
  });
});
```

## 🌐 E2E тесты

### Playwright тесты
```typescript
// tests/contacts.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Contacts Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contacts');
  });

  test('should display contacts list', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Контакты');
    await expect(page.locator('[data-testid="contacts-table"]')).toBeVisible();
  });

  test('should search contacts', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');
    await searchInput.fill('John');
    
    // Ждем результатов поиска
    await page.waitForTimeout(500);
    
    // Проверяем, что отображаются только контакты с "John"
    const contactRows = page.locator('[data-testid="contact-row"]');
    await expect(contactRows).toHaveCount(1);
  });

  test('should create new contact', async ({ page }) => {
    const createButton = page.locator('[data-testid="create-contact"]');
    await createButton.click();

    // Заполняем форму
    await page.locator('[data-testid="name-input"]').fill('New Contact');
    await page.locator('[data-testid="email-input"]').fill('new@example.com');
    
    const saveButton = page.locator('[data-testid="save-button"]');
    await saveButton.click();

    // Проверяем успешное создание
    await expect(page.locator('.toast-success')).toBeVisible();
    await expect(page.locator('text=New Contact')).toBeVisible();
  });

  test('should edit existing contact', async ({ page }) => {
    const editButton = page.locator('[data-testid="edit-contact-1"]').first();
    await editButton.click();

    // Изменяем имя
    const nameInput = page.locator('[data-testid="name-input"]');
    await nameInput.clear();
    await nameInput.fill('Updated Name');

    const saveButton = page.locator('[data-testid="save-button"]');
    await saveButton.click();

    // Проверяем обновление
    await expect(page.locator('.toast-success')).toBeVisible();
    await expect(page.locator('text=Updated Name')).toBeVisible();
  });
});
```

## 📊 Тестирование производительности

### Lighthouse CI
```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [push, pull_request]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Build application
        run: pnpm build
      
      - name: Start application
        run: pnpm start &
        env:
          CI: true
      
      - name: Run Lighthouse CI
        run: |
          pnpm add -g @lhci/cli
          lhci autorun
```

### Jest performance
```typescript
// performance/contacts.service.perf.spec.ts
describe('ContactsService Performance', () => {
  it('should handle large datasets efficiently', async () => {
    const startTime = Date.now();
    
    // Создаем большое количество контактов
    const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
      name: `Contact ${i}`,
      email: `contact${i}@example.com`,
    }));

    const result = await service.createMany(largeDataset);
    const endTime = Date.now();
    
    expect(result).toHaveLength(1000);
    expect(endTime - startTime).toBeLessThan(5000); // 5 секунд максимум
  });
});
```

## ♿ Тестирование доступности

### Accessibility тесты
```typescript
// components/ContactCard.a11y.test.tsx
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { ContactCard } from './ContactCard';

expect.extend(toHaveNoViolations);

test('should not have accessibility violations', async () => {
  const { container } = render(<ContactCard {...mockProps} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test('should have proper ARIA labels', () => {
  render(<ContactCard {...mockProps} />);
  
  expect(screen.getByLabelText('Edit contact')).toBeInTheDocument();
  expect(screen.getByLabelText('Delete contact')).toBeInTheDocument();
});
```

## 📈 Покрытие тестами

### Настройка coverage
```javascript
// jest.config.js
module.exports = {
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{ts,tsx}',
    '!src/**/*.test.{ts,tsx}',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

### Запуск coverage
```bash
# Frontend
pnpm test:coverage

# Backend
pnpm test:coverage

# Генерация HTML отчета
pnpm test:coverage:html
```

## 🔄 CI/CD интеграция

### GitHub Actions
```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18.x, 20.x]
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v3
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Run linting
        run: pnpm lint
      
      - name: Run tests
        run: pnpm test:ci
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
```

## 📋 Чек-лист тестирования

### Перед коммитом
- [ ] Unit тесты проходят
- [ ] Integration тесты проходят
- [ ] E2E тесты проходят
- [ ] Coverage не упал
- [ ] Линтер не показывает ошибок

### Перед релизом
- [ ] Все тесты проходят в CI
- [ ] Performance тесты проходят
- [ ] Accessibility тесты проходят
- [ ] Coverage соответствует требованиям
- [ ] E2E тесты покрывают основные сценарии

---

**🎯 Цель**: Обеспечение высокого качества кода через автоматизированное тестирование
