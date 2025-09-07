# 🚀 Развертывание CRM системы

## 📱 Firebase Hosting

Ваша CRM система уже развернута на Firebase и доступна по адресу:
**https://crm-akcent.web.app**

## 🔧 Локальная разработка

### 1. Запуск Frontend
```bash
cd apps/web
pnpm dev
```
Откройте http://localhost:3000

### 2. Запуск Backend API
```bash
cd apps/api
pnpm dev
```
API доступен на http://localhost:4000

## 🌐 Продакшн развертывание

### 1. Сборка проекта
```bash
cd apps/web
pnpm build
```

### 2. Развертывание на Firebase
```bash
cd ..
firebase deploy --only hosting
```

### 3. Проверка развертывания
Откройте https://crm-akcent.web.app

## 🔗 Настройка API прокси

### Автоматическое обновление ngrok URL
```bash
# Запустите ngrok туннель
ngrok http 4000

# В другом терминале обновите конфигурацию
./scripts/update-ngrok.sh

# Разверните обновления
firebase deploy --only hosting
```

### Ручное обновление ngrok URL
1. Запустите `ngrok http 4000`
2. Скопируйте новый URL из терминала
3. Обновите в файлах:
   - `firebase.json` - строка `destination`
   - `apps/api/server.js` - строка `redirectUri`
4. Выполните `firebase deploy --only hosting`

## 📁 Структура развертывания

```
apps/web/out/          # Собранные статические файлы
├── index.html         # Главная страница
├── contacts/          # Страница контактов
├── deals/            # Страница сделок
├── telephony/        # Страница телефонии
├── reports/          # Страница отчетов
├── settings/         # Страница настроек
└── _next/            # Next.js ресурсы

firebase.json          # Конфигурация Firebase
├── public            # Папка для развертывания
├── rewrites          # Правила проксирования API
└── headers           # HTTP заголовки
```

## 🚨 Устранение проблем

### API не отвечает
1. Проверьте, что ngrok запущен: `ngrok http 4000`
2. Проверьте URL в `firebase.json`
3. Перезапустите ngrok и обновите конфигурацию

### Страницы не загружаются
1. Убедитесь, что проект собран: `pnpm build`
2. Проверьте папку `apps/web/out/`
3. Переразверните: `firebase deploy --only hosting`

### Google OAuth не работает
1. Проверьте ngrok URL в `apps/api/server.js`
2. Убедитесь, что API доступен по новому URL
3. Перезапустите API сервер

## 🔄 Автоматизация

### Скрипт обновления ngrok
```bash
#!/bin/bash
# scripts/update-ngrok.sh

# Автоматически обновляет ngrok URL в конфигурации
# Использование: ./scripts/update-ngrok.sh
```

### Команды для быстрого развертывания
```bash
# Полный цикл развертывания
cd apps/web && pnpm build && cd .. && firebase deploy --only hosting

# Только обновление ngrok
./scripts/update-ngrok.sh && firebase deploy --only hosting
```

## 📊 Мониторинг

### Firebase Console
- **URL**: https://console.firebase.google.com/project/crm-akcent/overview
- **Hosting**: https://console.firebase.google.com/project/crm-akcent/hosting/main

### Статистика
- **Посещения**: Firebase Analytics
- **Производительность**: Firebase Performance
- **Ошибки**: Firebase Crashlytics

---

**🎯 Готово!** Ваша CRM система развернута и доступна по адресу https://crm-akcent.web.app
