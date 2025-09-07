#!/bin/bash

# Скрипт для радикального исправления проблемы с Google OAuth

echo "🔧 Радикальное исправление проблемы с Google OAuth..."

# Получаем текущий ngrok URL
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"[^"]*"' | head -1 | sed 's/"public_url":"//' | sed 's/"//')

if [ -z "$NGROK_URL" ]; then
    echo "❌ Не удалось получить ngrok URL. Убедитесь, что ngrok запущен на порту 4040"
    exit 1
fi

echo "📡 Найден ngrok URL: $NGROK_URL"

# Обновляем конфигурацию
echo "🔧 Обновление конфигурации..."

# Обновляем Firebase
sed -i '' "s|https://[a-zA-Z0-9]*\.ngrok-free\.app|$NGROK_URL|g" firebase.json

# Обновляем API сервер
sed -i '' "s|https://[a-zA-Z0-9]*\.ngrok-free\.app|$NGROK_URL|g" apps/api/server.js

# Устанавливаем переменную окружения
export NGROK_URL=$NGROK_URL

echo "✅ Конфигурация обновлена!"
echo "🌐 Новый ngrok URL: $NGROK_URL"

echo ""
echo "🚨 ВАЖНО: Теперь нужно обновить Google Cloud Console!"
echo ""
echo "📋 Пошаговая инструкция:"
echo "1. Откройте https://console.cloud.google.com/"
echo "2. Выберите проект: crm-akcent"
echo "3. Перейдите в 'APIs & Services' → 'Credentials'"
echo "4. Найдите OAuth 2.0 Client ID"
echo "5. Нажмите на него для редактирования"
echo "6. В поле 'Authorized redirect URIs' добавьте:"
echo "   - $NGROK_URL/api/google/oauth/callback"
echo "   - https://crm-akcent.web.app/api/google/oauth/callback"
echo "   - http://localhost:4000/api/google/oauth/callback"
echo "7. Нажмите 'Save'"
echo ""
echo "🔄 После обновления Google Cloud Console:"
echo "   ./scripts/update-ngrok.sh"
echo "   firebase deploy --only hosting"
echo ""
echo "🎯 Это решит проблему раз и навсегда!"
