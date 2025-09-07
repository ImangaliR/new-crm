import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_SCOPES,
  SUPPORTED_REDIRECT_URIS,
  getCurrentRedirectUri,
  createOAuthClient,
  isValidRedirectUri,
} from "./config.js";

import express from "express";
import cors from "cors";
import { google } from "googleapis";

const app = express();
const PORT = 4000;

// ---- CORS ----
const staticOrigins = ["https://crm-akcent.web.app", "http://localhost:3000"];
const ngrokOrigin = process.env.NGROK_URL || ""; // e.g. https://xxxx.ngrok-free.app
const allowedOrigins = [...staticOrigins, ngrokOrigin].filter(Boolean);

const corsOptions = {
  origin: (origin, cb) => {
    // allow non-browser clients (no origin) and allowed origins
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Origin",
    "Accept",
  ],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());

// ---- In-memory token store (replace with DB in prod) ----
const tokenStorage = new Map();

// ---- Routes ----
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "CRM API работает!" });
});

app.get("/api/google/debug", (_req, res) => {
  res.json({
    message: "✅ Google OAuth работает!",
    clientId: GOOGLE_CLIENT_ID,
    clientSecretSet: Boolean(GOOGLE_CLIENT_SECRET),
    currentRedirect: getCurrentRedirectUri(),
    supportedRedirects: SUPPORTED_REDIRECT_URIS,
    ngrokUrl: ngrokOrigin || null,
  });
});

// Generate OAuth URL
app.get("/api/google/oauth/url", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  try {
    const oauth2Client = createOAuthClient(google);
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: true,
      scope: GOOGLE_SCOPES,
      state: String(userId),
    });

    console.log(`🔐 Генерирую OAuth URL для пользователя ${userId}`);
    res.json({ url: authUrl });
  } catch (err) {
    console.error("❌ Ошибка генерации OAuth URL:", err);
    res.status(500).json({ error: "Failed to generate OAuth URL" });
  }
});

// OAuth callback
app.get("/api/google/oauth/callback", async (req, res) => {
  const { code, state } = req.query;
  if (!code || !state) {
    return res.redirect(
      "https://crm-akcent.web.app/settings?google=error&reason=missing_params"
    );
  }

  try {
    const oauth2Client = createOAuthClient(google);

    // Optional: validate redirect URI if you pass it explicitly elsewhere
    const redirectUri = getCurrentRedirectUri();
    if (
      !isValidRedirectUri(redirectUri) &&
      redirectUri !== getCurrentRedirectUri()
    ) {
      return res.redirect(
        "https://crm-akcent.web.app/settings?google=error&reason=redirect_uri_invalid"
      );
    }

    const { tokens } = await oauth2Client.getToken(String(code));
    oauth2Client.setCredentials(tokens);

    tokenStorage.set(String(state), {
      ...tokens,
      timestamp: Date.now(),
      redirectUri,
    });

    console.log(`✅ OAuth: токены получены для пользователя ${state}`);
    return res.redirect(
      `https://crm-akcent.web.app/settings?google=success&userId=${state}`
    );
  } catch (err) {
    console.error("❌ OAuth callback error:", err);
    let reason = "unknown";
    const msg = String(err?.message || "");
    if (msg.includes("redirect_uri_mismatch")) reason = "redirect_uri_mismatch";
    else if (msg.includes("invalid_grant")) reason = "invalid_grant";
    else if (msg.includes("access_denied")) reason = "access_denied";

    return res.redirect(
      `https://crm-akcent.web.app/settings?google=error&reason=${reason}`
    );
  }
});

// Account status
app.get("/api/google/oauth/account", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  const tokens = tokenStorage.get(String(userId));
  if (!tokens) {
    return res.json({
      connected: false,
      message: "Google аккаунт не подключен",
      userId,
    });
  }

  // consider access token ttl ~1h (depends on Google)
  const tokenAge = Date.now() - (tokens.timestamp || 0);
  if (tokenAge > 3600000) {
    tokenStorage.delete(String(userId));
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

// Disconnect
app.post("/api/google/oauth/disconnect", (req, res) => {
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ error: "userId is required" });

  tokenStorage.delete(String(userId));
  res.json({ success: true, message: "Google аккаунт отключен", userId });
});

// List Google Sheets
app.get("/api/google/sheets", async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  try {
    const tokens = tokenStorage.get(String(userId));
    if (!tokens)
      return res.status(401).json({ error: "No Google account found" });

    const oauth2Client = createOAuthClient(google);
    oauth2Client.setCredentials(tokens);
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    const response = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
      fields:
        "files(id,name,owners(displayName,emailAddress),modifiedTime,webViewLink,iconLink)",
      pageSize: 50,
      orderBy: "modifiedTime desc",
    });

    res.json({ success: true, sheets: response.data.files || [] });
  } catch (err) {
    console.error("Error getting sheets:", err);
    res.status(500).json({ error: "Failed to get sheets" });
  }
});

// Check sheet access
app.post("/api/google/sheets/access", async (req, res) => {
  const { userId, sheetId } = req.body || {};
  if (!userId || !sheetId)
    return res.status(400).json({ error: "userId and sheetId are required" });

  try {
    const tokens = tokenStorage.get(String(userId));
    if (!tokens)
      return res.status(401).json({ error: "No Google account found" });

    const oauth2Client = createOAuthClient(google);
    oauth2Client.setCredentials(tokens);
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    await drive.files.get({ fileId: String(sheetId) });
    res.json({ success: true, message: "Доступ к таблице подтвержден" });
  } catch (err) {
    console.error("Error checking sheet access:", err);
    res.status(500).json({ error: "Failed to check sheet access" });
  }
});

// Settings (stub)
app.get("/api/google/sheets/settings", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId is required" });
  res.json({ selectedSheetId: null, selectedSheetName: null });
});

app.post("/api/google/sheets/settings", (req, res) => {
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ error: "userId is required" });
  res.json({ success: true, message: "Настройки обновлены" });
});

// ---- Start ----
app.listen(PORT, () => {
  console.log(`🚀 CRM API запущен на порту ${PORT}`);
  console.log(`🔐 Google OAuth: redirect = ${getCurrentRedirectUri()}`);
  console.log(`🌐 Allowed origins: ${allowedOrigins.join(", ") || "(none)"}`);
});
