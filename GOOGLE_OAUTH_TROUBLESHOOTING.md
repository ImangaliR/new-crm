# 🔧 Google OAuth Troubleshooting Guide

## ❌ **Ошибка: "The OAuth client was not found"**

### 🔍 **Пошаговая диагностика:**

#### **1. Проверьте активацию OAuth клиента**
- Перейдите в [Google Cloud Console](https://console.cloud.google.com/)
- Выберите проект `oceanic-diagram-464911-r7`
- Перейдите в **"APIs & Services"** → **"Credentials"**
- Найдите OAuth 2.0 Client ID "CRM Local"
- Убедитесь, что статус **"Enabled"**

#### **2. Проверьте включенные API**
В **"APIs & Services"** → **"Library"** должны быть включены:
- ✅ **Google+ API** (или Google OAuth2 API)
- ✅ **Google Drive API**
- ✅ **Google Sheets API**

#### **3. Проверьте OAuth consent screen**
- Перейдите в **"APIs & Services"** → **"OAuth consent screen"**
- Убедитесь, что настроен и опубликован
- Добавьте `localhost` в **Authorized domains**

#### **4. Проверьте настройки OAuth клиента**
В OAuth 2.0 Client ID "CRM Local":
- **Application type**: Web application
- **Authorized JavaScript origins**: `http://localhost:3000`
- **Authorized redirect URIs**: `http://localhost:4000/api/google/oauth/callback`

#### **5. Проверьте проект**
- Убедитесь, что выбран правильный проект
- Проверьте, что проект активен и не заблокирован

### 🚀 **Быстрое исправление:**

1. **Пересоздайте OAuth клиент:**
   - Удалите существующий "CRM Local"
   - Создайте новый OAuth 2.0 Client ID
   - Настройте заново

2. **Проверьте API:**
   - Включите все необходимые API
   - Подождите несколько минут для активации

3. **Обновите .env файл:**
   - Замените credentials на новые
   - Перезапустите API

### 📞 **Если ничего не помогает:**
- Проверьте статус Google Cloud Console
- Убедитесь, что аккаунт не заблокирован
- Попробуйте создать новый проект
