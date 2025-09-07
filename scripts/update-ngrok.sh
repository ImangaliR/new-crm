#!/bin/bash

# Скрипт для обновления ngrok URL в конфигурации CRM системы

echo "🔄 Обновление ngrok URL..."

# Получаем текущий ngrok URL
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"[^"]*"' | head -1 | sed 's/"public_url":"//' | sed 's/"//')

if [ -z "$NGROK_URL" ]; then
    echo "❌ Не удалось получить ngrok URL. Убедитесь, что ngrok запущен на порту 4040"
    exit 1
fi

echo "📡 Найден ngrok URL: $NGROK_URL"

# Обновляем Firebase конфигурацию
echo "🔧 Обновление firebase.json..."
sed -i '' "s|https://[a-zA-Z0-9]*\.ngrok-free\.app|$NGROK_URL|g" firebase.json

# Обновляем API сервер
echo "🔧 Обновление apps/api/server.js..."
sed -i '' "s|https://[a-zA-Z0-9]*\.ngrok-free\.app|$NGROK_URL|g" apps/api/server.js

echo "✅ Конфигурация обновлена!"
echo "🌐 Новый ngrok URL: $NGROK_URL"
echo ""
echo "🚀 Для применения изменений выполните:"
echo "   firebase deploy --only hosting"
echo ""
echo "📱 Ваша CRM система доступна по адресу:"
echo "   https://crm-akcent.web.app"
