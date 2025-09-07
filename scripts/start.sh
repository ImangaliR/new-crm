#!/bin/bash

# 🚀 CRM System Quick Start Script
# Автоматический запуск всех сервисов

set -e

echo "🚀 Запуск CRM системы..."

# Проверка Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Установите Docker Desktop"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Установите Docker Compose"
    exit 1
fi

# Проверка .env файла
if [ ! -f .env ]; then
    echo "📝 Создание .env файла из примера..."
    cp .env.example .env
    echo "⚠️  Отредактируйте .env файл с вашими настройками"
    echo "   Особенно важны: DATABASE_URL, REDIS_URL, JWT_SECRET"
    read -p "Нажмите Enter после редактирования .env файла..."
fi

# Остановка существующих контейнеров
echo "🛑 Остановка существующих контейнеров..."
docker-compose down 2>/dev/null || true

# Сборка образов
echo "🔨 Сборка Docker образов..."
docker-compose build

# Запуск сервисов
echo "🚀 Запуск сервисов..."
docker-compose up -d

# Ожидание готовности сервисов
echo "⏳ Ожидание готовности сервисов..."
sleep 10

# Проверка статуса
echo "📊 Статус сервисов:"
docker-compose ps

# Проверка здоровья API
echo "🏥 Проверка здоровья API..."
max_attempts=30
attempt=1

while [ $attempt -le $max_attempts ]; do
    if curl -s http://localhost:4000/api/health > /dev/null 2>&1; then
        echo "✅ API готов!"
        break
    fi
    
    echo "⏳ Попытка $attempt/$max_attempts - API еще не готов..."
    sleep 2
    attempt=$((attempt + 1))
done

if [ $attempt -gt $max_attempts ]; then
    echo "❌ API не запустился за ожидаемое время"
    echo "Проверьте логи: docker-compose logs api"
    exit 1
fi

# Проверка веб-приложения
echo "🌐 Проверка веб-приложения..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Веб-приложение готово!"
else
    echo "⚠️  Веб-приложение еще загружается..."
fi

echo ""
echo "🎉 CRM система запущена!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 API: http://localhost:4000"
echo "📚 API Docs: http://localhost:4000/api/docs"
echo "🗄️  Database: localhost:5432"
echo "🔴 Redis: localhost:6379"
echo ""
echo "📋 Полезные команды:"
echo "   Просмотр логов: docker-compose logs -f"
echo "   Остановка: docker-compose down"
echo "   Перезапуск: docker-compose restart"
echo "   Статус: docker-compose ps"
echo ""
echo "🔑 Тестовые аккаунты:"
echo "   Admin: admin@crm.local / admin123"
echo "   ROP: rop@crm.local / rop123"
echo "   Manager: manager1@crm.local / manager123"
echo ""
echo "📖 Документация: README.md"
echo "🐛 Проблемы: docker-compose logs [service-name]"
