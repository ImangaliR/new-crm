# 🔐 Google OAuth Setup для CRM системы

## 📋 **Что нужно сделать**

### **1. Перейти в Google Cloud Console**
- Откройте [console.cloud.google.com](https://console.cloud.google.com/)
- Войдите в свой Google аккаунт

### **2. Создать новый проект**
- Нажмите на название проекта вверху
- Выберите "New Project"
- Назовите проект: `CRM System` или `Akcent Academy CRM`
- Нажмите "Create"

### **3. Включить необходимые API**
В меню слева выберите **"APIs & Services"** → **"Library"** и включите:

- ✅ **Google+ API** (или Google OAuth2 API)
- ✅ **Google Drive API** 
- ✅ **Google Sheets API**

### **4. Создать OAuth 2.0 Client ID**
1. Перейдите в **"APIs & Services"** → **"Credentials"**
2. Нажмите **"Create Credentials"** → **"OAuth 2.0 Client IDs"**
3. Если появится предупреждение о консоли OAuth, нажмите "Configure Consent Screen"
4. Выберите тип приложения: **"Web application"**

### **5. Настройка OAuth клиента**

**Application name:** `CRM System`

**Authorized JavaScript origins:**
```
http://localhost:3000
http://localhost:4000
```

**Authorized redirect URIs:**
```
http://localhost:4000/api/google/oauth/callback
http://localhost:3000/api/google/oauth/callback
```

### **6. Получить credentials**
После создания вы получите:
- **Client ID** (например: `123456789-abcdef.apps.googleusercontent.com`)
- **Client Secret** (например: `GOCSPX-abcdefghijklmnop`)

### **7. Обновить .env файл**
Замените в корневом `.env` файле:

```bash
# Google OAuth (заполните после создания в Google Cloud Console)
GOOGLE_OAUTH_CLIENT_ID=ВАШ_НОВЫЙ_CLIENT_ID
GOOGLE_OAUTH_CLIENT_SECRET=ВАШ_НОВЫЙ_CLIENT_SECRET
GOOGLE_OAUTH_REDIRECT=http://localhost:4000/api/google/oauth/callback
```

### **8. Перезапустить API**
```bash
pkill -f "nest start"
pnpm --filter api start:dev
```

## 🚨 **Важные моменты**

- **Тип приложения:** Обязательно "Web application"
- **Redirect URI:** Должен точно совпадать с тем, что в коде
- **JavaScript origins:** Нужны для веб-интерфейса
- **Проект должен быть активным**

## 🧪 **Тестирование**

После настройки проверьте:
```bash
curl "http://localhost:4000/api/google/debug"
curl "http://localhost:4000/api/google/oauth/url?userId=demo"
```

## 📞 **Если что-то не работает**

1. Проверьте, что все API включены
2. Убедитесь, что OAuth клиент типа "Web application"
3. Проверьте redirect URI
4. Перезапустите API после изменения .env
5. Проверьте логи в консоли

## 🔗 **Полезные ссылки**

- [Google Cloud Console](https://console.cloud.google.com/)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Drive API](https://developers.google.com/drive/api)
- [Google Sheets API](https://developers.google.com/sheets/api)
