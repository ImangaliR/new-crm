import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from "./config.js";

const express = require("express");
const cors = require("cors");
const { google } = require("googleapis");

const app = express();
const PORT = 4000;

// Middleware
app.use(
  cors({
    origin: ["https://crm-akcent.web.app", "http://localhost:3000"],
    credentials: true,
  })
);

app.use(express.json());

// Google OAuth credentials
const GOOGLE_CONFIG = {
  clientId: GOOGLE_CLIENT_ID,
  clientSecret: GOOGLE_CLIENT_SECRET,
  redirectUri: "https://57d7251cb127.ngrok-free.app/api/google/oauth/callback", // Callback на backend!
  scopes: [
    "https://www.googleapis.com/auth/drive.readonly",
    "https://www.googleapis.com/auth/spreadsheets",
  ],
};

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
    redirect: GOOGLE_CONFIG.redirectUri,
  });
});

// Generate OAuth URL
app.get("/api/google/oauth/url", (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  const oauth2Client = new google.auth.OAuth2(
    GOOGLE_CONFIG.clientId,
    GOOGLE_CONFIG.clientSecret,
    GOOGLE_CONFIG.redirectUri
  );

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: true,
    scope: GOOGLE_CONFIG.scopes,
    state: userId,
  });

  res.json({ url: authUrl });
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
app.get("/api/google/account", (req, res) => {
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
app.post("/api/google/disconnect", (req, res) => {
  const { userId } = req.query;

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
app.get("/api/google/sheets/list", async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  try {
    const tokens = tokenStorage.get(userId);
    if (!tokens) {
      return res.status(401).json({ error: "No Google account found" });
    }

    const oauth2Client = createOAuthClient(google);
    oauth2Client.setCredentials(tokens);
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    const response = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
      fields:
        "files(id,name,owners(displayName,emailAddress),modifiedTime,webViewLink)",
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

// Start server
app.listen(PORT, () => {
  console.log(`🚀 CRM API запущен на порту ${PORT}`);
  console.log(`🔐 Google OAuth настроен`);
  console.log(`🌐 CORS разрешен для Firebase`);
});
