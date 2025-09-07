# 👨‍💻 Руководство по разработке CRM

## 🎯 Обзор разработки

Этот документ содержит инструкции для разработчиков по работе с CRM системой.

## 🏗️ Архитектура системы

### Frontend (Next.js 14)
```
apps/web/
├── src/
│   ├── app/                 # App Router страницы
│   ├── components/          # Переиспользуемые компоненты
│   ├── lib/                # Утилиты и хелперы
│   ├── hooks/              # React хуки
│   ├── store/              # Zustand store
│   └── types/              # TypeScript типы
```

### Backend (NestJS)
```
apps/api/
├── src/
│   ├── auth/               # Аутентификация
│   ├── contacts/           # CRUD контактов
│   ├── deals/              # CRUD сделок
│   ├── calls/              # Управление звонками
│   ├── reports/            # Отчеты и аналитика
│   └── sheets/             # Google Sheets интеграция
├── prisma/                 # Схема базы данных
└── test/                   # Тесты
```

## 🛠️ Технологический стек

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.x
- **UI Components**: shadcn/ui + Radix UI
- **State Management**: Zustand
- **Animations**: Framer Motion

### Backend
- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 16 + Prisma ORM
- **Cache**: Redis 7.x
- **Queue**: BullMQ
- **Auth**: JWT + Passport

## 🚀 Настройка среды разработки

### 1. Клонирование репозитория
```bash
git clone https://github.com/your-username/new-crm.git
cd new-crm
```

### 2. Установка зависимостей
```bash
# Установка всех зависимостей
pnpm install

# Или по отдельности
cd apps/web && pnpm install
cd ../api && pnpm install
```

### 3. Настройка переменных окружения
```bash
# Frontend
cd apps/web
cp .env.example .env.local

# Backend
cd ../api
cp .env.example .env
```

### 4. Запуск базы данных
```bash
# PostgreSQL в Docker
docker run --name crm-postgres \
  -e POSTGRES_DB=crm \
  -e POSTGRES_USER=crm \
  -e POSTGRES_PASSWORD=crm \
  -p 5432:5432 \
  -d postgres:16-alpine

# Redis в Docker
docker run --name crm-redis \
  -p 6379:6379 \
  -d redis:7-alpine
```

### 5. Инициализация базы данных
```bash
cd apps/api
pnpm prisma generate
pnpm prisma migrate dev
pnpm prisma db seed
```

## 🔧 Команды разработки

### Frontend
```bash
cd apps/web

# Разработка
pnpm dev              # Запуск dev сервера
pnpm build            # Сборка для продакшна
pnpm start            # Запуск продакшн сборки
pnpm lint             # Проверка кода
pnpm lint:fix         # Автоисправление
```

### Backend
```bash
cd apps/api

# Разработка
pnpm start:dev        # Запуск с hot reload
pnpm build            # Сборка
pnpm start            # Запуск продакшн
pnpm test             # Запуск тестов
pnpm test:watch       # Тесты в watch режиме
```

### База данных
```bash
cd apps/api

# Prisma команды
pnpm prisma generate  # Генерация клиента
pnpm prisma migrate dev # Создание миграции
pnpm prisma migrate deploy # Применение миграций
pnpm prisma db push   # Push схемы в БД
pnpm prisma db seed   # Заполнение данными
pnpm prisma studio    # GUI для БД
```

## 📝 Стандарты кода

### TypeScript
```typescript
// ✅ Правильно
interface Contact {
  id: string;
  name: string;
  email?: string; // Опциональное поле
  createdAt: Date;
}

// ❌ Неправильно
interface Contact {
  id: any;
  name: string;
  email: string | null;
  createdAt: any;
}
```

### React компоненты
```typescript
// ✅ Правильно
interface ContactCardProps {
  contact: Contact;
  onEdit?: (contact: Contact) => void;
  onDelete?: (id: string) => void;
}

export function ContactCard({ 
  contact, 
  onEdit, 
  onDelete 
}: ContactCardProps) {
  // ...
}

// ❌ Неправильно
export function ContactCard(props: any) {
  // ...
}
```

### CSS классы
```typescript
// ✅ Правильно
import { cn } from '@/lib/utils';

const buttonClasses = cn(
  'px-4 py-2 rounded-lg',
  'bg-brand-500 hover:bg-brand-600',
  'text-white font-medium',
  'transition-colors duration-200',
  disabled && 'opacity-50 cursor-not-allowed'
);

// ❌ Неправильно
const buttonClasses = 'px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium';
```

## 🧪 Тестирование

### Frontend тесты
```typescript
// components/ContactCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ContactCard } from './ContactCard';

describe('ContactCard', () => {
  it('renders contact information correctly', () => {
    render(<ContactCard {...mockProps} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    render(<ContactCard {...mockProps} />);
    
    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);
    
    expect(mockProps.onEdit).toHaveBeenCalledWith(mockContact);
  });
});
```

### Backend тесты
```typescript
// contacts/contacts.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ContactsService } from './contacts.service';

describe('ContactsService', () => {
  let service: ContactsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ContactsService],
    }).compile();

    service = module.get<ContactsService>(ContactsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

## 🔍 Отладка

### Frontend отладка
```typescript
// Добавление логирования
console.log('Contact data:', contact);

// React DevTools
// Установить расширение React Developer Tools

// Network tab
// Проверить API запросы в DevTools
```

### Backend отладка
```typescript
// Добавление логирования
import { Logger } from '@nestjs/common';

@Injectable()
export class ContactsService {
  private readonly logger = new Logger(ContactsService.name);

  async findAll(query: FindContactsDto) {
    this.logger.log(`Finding contacts with query: ${JSON.stringify(query)}`);
    // ...
  }
}

// Debug режим
// В .env: DEBUG=*
// В package.json: "start:debug": "nest start --debug --watch"
```

## 🔄 Git workflow

### Создание feature branch
```bash
git checkout -b feature/contact-management
git push -u origin feature/contact-management
```

### Commit сообщения
```bash
# ✅ Правильно
feat: add contact management system
fix: resolve contact form validation issue
docs: update API documentation
style: improve contact card design
refactor: simplify contact service logic
test: add contact service tests

# ❌ Неправильно
update stuff
fix bug
wip
```

### Pull Request
1. Создать PR в GitHub
2. Добавить описание изменений
3. Указать связанные issues
4. Запросить review у команды
5. Пройти все проверки (lint, tests)

## 📋 Чек-лист перед коммитом

### Код
- [ ] Код проходит линтер (`pnpm lint`)
- [ ] Все TypeScript ошибки исправлены
- [ ] Тесты проходят (`pnpm test`)
- [ ] Код отформатирован (`pnpm format`)

### Функциональность
- [ ] Новая функциональность работает
- [ ] Существующая функциональность не сломана
- [ ] UI выглядит корректно
- [ ] Адаптивность проверена

### Документация
- [ ] README обновлен при необходимости
- [ ] Комментарии добавлены к сложной логике
- [ ] API изменения задокументированы
- [ ] Типы TypeScript описаны

---

**🎯 Цель**: Поддержание высокого качества кода и эффективной разработки в команде
