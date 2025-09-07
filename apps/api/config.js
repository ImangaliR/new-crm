import "dotenv/config";

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  throw new Error("Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET env vars");
}

// Конфигурация Google OAuth
const GOOGLE_CONFIG = {
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  scopes: [
    "https://www.googleapis.com/auth/drive.readonly",
    "https://www.googleapis.com/auth/spreadsheets",
  ],
};

// Поддерживаемые redirect URI для надежности
const SUPPORTED_REDIRECT_URIS = [
  "https://01a5f5c74ddd.ngrok-free.app/api/google/oauth/callback",
  "https://crm-akcent.web.app/api/google/oauth/callback",
  "http://localhost:4000/api/google/oauth/callback",
];

// Функция для получения актуального redirect URI
function getCurrentRedirectUri() {
  // Приоритет: текущий ngrok URL из переменной окружения
  const currentNgrokUrl =
    process.env.NGROK_URL || "https://01a5f5c74ddd.ngrok-free.app";
  return `${currentNgrokUrl}/api/google/oauth/callback`;
}

// Функция для создания OAuth клиента с текущим redirect URI
function createOAuthClient(google) {
  const redirectUri = getCurrentRedirectUri();
  console.log(`🔐 Создаю OAuth клиент с redirect URI: ${redirectUri}`);

  return new google.auth.OAuth2(
    GOOGLE_CONFIG.clientId,
    GOOGLE_CONFIG.clientSecret,
    redirectUri
  );
}

// Функция для валидации redirect URI
function isValidRedirectUri(uri) {
  return SUPPORTED_REDIRECT_URIS.includes(uri);
}

module.exports = {
  GOOGLE_CONFIG,
  SUPPORTED_REDIRECT_URIS,
  getCurrentRedirectUri,
  createOAuthClient,
  isValidRedirectUri,
};
