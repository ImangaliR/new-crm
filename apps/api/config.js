// apps/api/config.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Explicitly load the ROOT .env (../../.env from apps/api)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// --- Google OAuth config (exports) ---
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
export const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/spreadsheets",
];

// Supported redirect URIs
export const SUPPORTED_REDIRECT_URIS = [
  "http://localhost:4000/api/google/oauth/callback",
  "https://crm-akcent.web.app/api/google/oauth/callback",
  // ngrok base is optional; getCurrentRedirectUri() handles it dynamically
];

// Current redirect (prefers NGROK_URL, else explicit env, else localhost)
export function getCurrentRedirectUri() {
  const ngrok = process.env.NGROK_URL; // e.g. https://xxxx.ngrok-free.app
  if (ngrok) return `${ngrok}/api/google/oauth/callback`;
  if (process.env.GOOGLE_OAUTH_REDIRECT)
    return process.env.GOOGLE_OAUTH_REDIRECT;
  return "http://localhost:4000/api/google/oauth/callback";
}

// Create OAuth2 client
export function createOAuthClient(google) {
  const redirectUri = getCurrentRedirectUri();
  console.log(`🔐 OAuth redirect URI: ${redirectUri}`);
  return new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    redirectUri
  );
}

// Validate redirect
export function isValidRedirectUri(uri) {
  return (
    SUPPORTED_REDIRECT_URIS.includes(uri) || uri === getCurrentRedirectUri()
  );
}

// Safety check in dev
if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  console.warn("⚠️ Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in .env");
}
