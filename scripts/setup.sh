#!/bin/bash

echo "🚀 Настройка CRM системы..."

# Проверка наличия Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Установите Docker и попробуйте снова."
    exit 1
fi

# Проверка наличия Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Установите Docker Compose и попробуйте снова."
    exit 1
fi

# Создание .env файла если не существует
if [ ! -f .env ]; then
    echo "📝 Создание .env файла..."
    cp .env.example .env
    echo "⚠️  Отредактируйте .env файл с вашими настройками"
    echo "   Особенно важны: JWT_SECRET, GOOGLE_SHEETS_ID"
fi

# Создание необходимых директорий
echo "📁 Создание директорий..."
mkdir -p infra/docker/asterisk/sounds/custom
mkdir -p infra/docker/asterisk/recordings
mkdir -p infra/docker/nginx/ssl
mkdir -p secrets

# Генерация self-signed сертификата для разработки
if [ ! -f infra/docker/nginx/ssl/cert.pem ]; then
    echo "🔐 Генерация self-signed SSL сертификата..."
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout infra/docker/nginx/ssl/key.pem \
        -out infra/docker/nginx/ssl/cert.pem \
        -subj "/C=KZ/ST=Almaty/L=Almaty/O=CRM/OU=IT/CN=localhost"
fi

# Создание звукового файла предупреждения (заглушка)
if [ ! -f infra/docker/asterisk/sounds/custom/recording_notice.wav ]; then
    echo "🎵 Создание заглушки для звукового файла..."
    echo "⚠️  Замените infra/docker/asterisk/sounds/custom/recording_notice.wav на реальный файл"
    touch infra/docker/asterisk/sounds/custom/recording_notice.wav
fi

# Установка зависимостей
echo "📦 Установка зависимостей..."
pnpm install

# Генерация Prisma клиента
echo "🗄️  Генерация Prisma клиента..."
pnpm db:generate

# Запуск Docker контейнеров
echo "🐳 Запуск Docker контейнеров..."
cd infra/docker
docker compose up -d

# Ожидание запуска базы данных
echo "⏳ Ожидание запуска базы данных..."
sleep 30

# Применение миграций
echo "🔄 Применение миграций базы данных..."
cd ../..
pnpm db:migrate

# Заполнение тестовыми данными
echo "🌱 Заполнение тестовыми данными..."
pnpm db:seed

echo ""
echo "✅ Настройка завершена!"
echo ""
echo "🌐 Доступ к системе:"
echo "   Frontend: https://localhost"
echo "   API: https://localhost/api"
echo "   Swagger: https://localhost/api/docs"
echo ""
echo "👤 Тестовые пользователи:"
echo "   Admin: admin@crm.local / admin123"
echo "   ROP: rop@crm.local / rop123"
echo "   Manager: manager1@crm.local / manager123"
echo ""
echo "📞 Для настройки телефонии:"
echo "   1. Добавьте реальный звуковой файл в infra/docker/asterisk/sounds/custom/recording_notice.wav"
echo "   2. Настройте SIP транк в .env (ASTERISK_TRUNK_NAME)"
echo "   3. Проверьте статус Asterisk: docker exec crm_asterisk asterisk -rx 'core show version'"
echo ""
echo "🔗 Для интеграции Google Sheets:"
echo "   1. Создайте сервисный аккаунт в Google Cloud Console"
echo "   2. Скачайте JSON ключ в secrets/gsheets.json"
echo "   3. Укажите GOOGLE_SHEETS_ID в .env"
echo ""
echo "🚨 Важно:"
echo "   - Измените JWT_SECRET в .env для продакшена"
echo "   - Настройте реальные SSL сертификаты для продакшена"
echo "   - Проверьте настройки безопасности в nginx.conf"
