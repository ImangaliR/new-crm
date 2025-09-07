import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from "./config.js";

const express = require("express");
const cors = require("cors");
const { google } = require("googleapis");

const app = express();
const PORT = 4000;

// Middleware
app.use(
  cors({
    origin: [
      "https://crm-akcent.web.app",
      "http://localhost:3000",
      "https://edb838174ddf.ngrok-free.app",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Origin",
      "Accept",
    ],
  })
);

// Добавляем preflight обработчик
app.options("*", cors());

app.use(express.json());

// Google OAuth credentials
const GOOGLE_CONFIG = {
  clientId: GOOGLE_CLIENT_ID,
  clientSecret: GOOGLE_CLIENT_SECRET,
  scopes: [
    "https://www.googleapis.com/auth/drive.readonly",
    "https://www.googleapis.com/auth/spreadsheets",
  ],
};

// Поддерживаемые redirect URI для надежности
const SUPPORTED_REDIRECT_URIS = [
  "https://93c74fa97d9c.ngrok-free.app/api/google/oauth/callback",
  "https://crm-akcent.web.app/api/google/oauth/callback",
  "http://localhost:4000/api/google/oauth/callback",
];

// Функция для получения актуального redirect URI
function getCurrentRedirectUri() {
  // Приоритет: текущий ngrok URL из переменной окружения
  const currentNgrokUrl =
    process.env.NGROK_URL || "https://93c74fa97d9c.ngrok-free.app";
  return `${currentNgrokUrl}/api/google/oauth/callback`;
}

// Функция для создания OAuth клиента с текущим redirect URI
function createOAuthClient() {
  const redirectUri = getCurrentRedirectUri();
  console.log(`🔐 Создаю OAuth клиент с redirect URI: ${redirectUri}`);

  return new google.auth.OAuth2(
    GOOGLE_CONFIG.clientId,
    GOOGLE_CONFIG.clientSecret,
    redirectUri
  );
}

// Простое хранилище токенов в памяти
const tokenStorage = new Map();

// Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CRM API работает!" });
});

// Google OAuth debug
app.get("/api/google/debug", (req, res) => {
  res.json({
    message: "✅ Google OAuth работает!",
    clientId: GOOGLE_CONFIG.clientId,
    currentRedirect: getCurrentRedirectUri(),
    supportedRedirects: SUPPORTED_REDIRECT_URIS,
    ngrokUrl: process.env.NGROK_URL || "https://93c74fa97d9c.ngrok-free.app",
  });
});

// Generate OAuth URL
app.get("/api/google/oauth/url", (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const oauth2Client = createOAuthClient();
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: true,
      scope: GOOGLE_CONFIG.scopes,
      state: userId,
    });

    console.log(`🔐 Генерирую OAuth URL для пользователя ${userId}`);
    res.json({ url: authUrl });
  } catch (error) {
    console.error("❌ Ошибка генерации OAuth URL:", error);
    res.status(500).json({ error: "Failed to generate OAuth URL" });
  }
});

// OAuth callback
app.get("/api/google/oauth/callback", async (req, res) => {
  const { code, state } = req.query;

  if (!code || !state) {
    console.error("❌ OAuth callback: отсутствует code или state");
    return res.redirect(
      "https://crm-akcent.web.app/settings?google=error&reason=missing_params"
    );
  }

  try {
    console.log(`🔄 OAuth callback: обработка кода для пользователя ${state}`);

    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);

    console.log(`✅ OAuth callback: токены получены для пользователя ${state}`);

    // Сохраняем токены
    tokenStorage.set(state, {
      ...tokens,
      timestamp: Date.now(),
      redirectUri: getCurrentRedirectUri(),
    });

    // Успешное перенаправление
    res.redirect(
      `https://crm-akcent.web.app/settings?google=success&userId=${state}`
    );
  } catch (error) {
    console.error("❌ OAuth callback error:", error);

    // Детальная информация об ошибке
    let errorReason = "unknown";
    if (error.message.includes("redirect_uri_mismatch")) {
      errorReason = "redirect_uri_mismatch";
    } else if (error.message.includes("invalid_grant")) {
      errorReason = "invalid_grant";
    } else if (error.message.includes("access_denied")) {
      errorReason = "access_denied";
    }

    res.redirect(
      `https://crm-akcent.web.app/settings?google=error&reason=${errorReason}`
    );
  }
});

// Get account status
app.get("/api/google/oauth/account", (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  const tokens = tokenStorage.get(userId);

  if (!tokens) {
    return res.json({
      connected: false,
      message: "Google аккаунт не подключен",
      userId,
    });
  }

  // Проверяем, не истек ли токен (1 час)
  const tokenAge = Date.now() - tokens.timestamp;
  if (tokenAge > 3600000) {
    tokenStorage.delete(userId);
    return res.json({
      connected: false,
      message: "Токен истек, нужно переподключиться",
      userId,
    });
  }

  res.json({
    connected: true,
    message: "Google аккаунт подключен",
    userId,
    redirectUri: tokens.redirectUri,
  });
});

// Disconnect Google account
app.post("/api/google/oauth/disconnect", (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  tokenStorage.delete(userId);

  res.json({
    success: true,
    message: "Google аккаунт отключен",
    userId,
  });
});

// List Google Sheets
app.get("/api/google/sheets", async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const tokens = tokenStorage.get(userId);
    if (!tokens) {
      return res.status(401).json({ error: "No Google account found" });
    }

    const oauth2Client = createOAuthClient();
    oauth2Client.setCredentials(tokens);
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    const response = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
      fields:
        "files(id,name,owners(displayName,emailAddress),modifiedTime,webViewLink,iconLink,url)",
      pageSize: 50,
      orderBy: "modifiedTime desc",
    });

    res.json({
      success: true,
      sheets: response.data.files || [],
    });
  } catch (error) {
    console.error("Error getting sheets:", error);
    res.status(500).json({ error: "Failed to get sheets" });
  }
});

// Check sheet access
app.post("/api/google/sheets/access", async (req, res) => {
  const { userId, sheetId } = req.body;

  if (!userId || !sheetId) {
    return res.status(400).json({ error: "userId and sheetId are required" });
  }

  try {
    const tokens = tokenStorage.get(userId);
    if (!tokens) {
      return res.status(401).json({ error: "No Google account found" });
    }

    const oauth2Client = createOAuthClient();
    oauth2Client.setCredentials(tokens);
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    // Проверяем доступ к файлу
    await drive.files.get({ fileId: sheetId });

    res.json({
      success: true,
      message: "Доступ к таблице подтвержден",
    });
  } catch (error) {
    console.error("Error checking sheet access:", error);
    res.status(500).json({ error: "Failed to check sheet access" });
  }
});

// Get sheets settings
app.get("/api/google/sheets/settings", (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  // В реальном приложении здесь была бы база данных
  res.json({
    selectedSheetId: null,
    selectedSheetName: null,
  });
});

// Update sheets settings
app.post("/api/google/sheets/settings", (req, res) => {
  const { userId, selectedSheetId, selectedSheetName } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  // В реальном приложении здесь была бы база данных
  res.json({
    success: true,
    message: "Настройки обновлены",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 CRM API запущен на порту ${PORT}`);
  console.log(`🔐 Google OAuth настроен`);
  console.log(`🌐 CORS исправлен для Firebase`);
  console.log(`📡 Текущий ngrok URL: ${getCurrentRedirectUri()}`);
});
