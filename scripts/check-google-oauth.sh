#!/bin/bash

echo "🔐 Проверка Google OAuth настроек"
echo "=================================="

# Проверяем корневой .env
echo -e "\n📁 Корневой .env файл:"
if grep -q "GOOGLE_OAUTH_CLIENT_ID" .env; then
    CLIENT_ID=$(grep "GOOGLE_OAUTH_CLIENT_ID" .env | cut -d'=' -f2)
    if [[ "$CLIENT_ID" == "your_new_client_id_here" ]]; then
        echo "❌ GOOGLE_OAUTH_CLIENT_ID не настроен (используйте шаблон)"
    else
        echo "✅ GOOGLE_OAUTH_CLIENT_ID: $CLIENT_ID"
    fi
else
    echo "❌ GOOGLE_OAUTH_CLIENT_ID не найден"
fi

if grep -q "GOOGLE_OAUTH_CLIENT_SECRET" .env; then
    CLIENT_SECRET=$(grep "GOOGLE_OAUTH_CLIENT_SECRET" .env | cut -d'=' -f2)
    if [[ "$CLIENT_SECRET" == "your_new_client_secret_here" ]]; then
        echo "❌ GOOGLE_OAUTH_CLIENT_SECRET не настроен (используйте шаблон)"
    else
        echo "✅ GOOGLE_OAUTH_CLIENT_SECRET: ***"
    fi
else
    echo "❌ GOOGLE_OAUTH_CLIENT_SECRET не найден"
fi

if grep -q "GOOGLE_OAUTH_REDIRECT" .env; then
    REDIRECT=$(grep "GOOGLE_OAUTH_REDIRECT" .env | cut -d'=' -f2)
    echo "✅ GOOGLE_OAUTH_REDIRECT: $REDIRECT"
else
    echo "❌ GOOGLE_OAUTH_REDIRECT не найден"
fi

# Проверяем API
echo -e "\n🌐 Проверка API:"
if curl -s "http://localhost:4000/api/health" > /dev/null 2>&1; then
    echo "✅ API работает на порту 4000"
    
    # Проверяем Google OAuth debug
    if curl -s "http://localhost:4000/api/google/debug" > /dev/null 2>&1; then
        echo "✅ Google OAuth debug endpoint доступен"
        
        # Получаем debug информацию
        DEBUG_INFO=$(curl -s "http://localhost:4000/api/google/debug")
        CLIENT_ID_API=$(echo "$DEBUG_INFO" | jq -r '.clientId' 2>/dev/null)
        
        if [[ "$CLIENT_ID_API" == "your_new_client_id_here" ]]; then
            echo "❌ API использует шаблонные credentials"
        elif [[ "$CLIENT_ID_API" == "null" ]]; then
            echo "❌ API не может получить credentials"
        else
            echo "✅ API использует credentials: $CLIENT_ID_API"
        fi
    else
        echo "❌ Google OAuth debug endpoint недоступен"
    fi
else
    echo "❌ API не работает на порту 4000"
fi

echo -e "\n📋 Следующие шаги:"
echo "1. Следуйте инструкции в GOOGLE_OAUTH_SETUP.md"
echo "2. Создайте OAuth клиент в Google Cloud Console"
echo "3. Обновите .env файл с новыми credentials"
echo "4. Перезапустите API: pnpm --filter api start:dev"
echo "5. Проверьте работу: curl http://localhost:4000/api/google/debug"
