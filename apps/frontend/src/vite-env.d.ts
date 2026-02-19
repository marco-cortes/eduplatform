/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Full API base URL (e.g. "https://api.example.com/api" or "/api" for dev proxy) */
  readonly VITE_API_BASE?: string;
  /** API server origin for OAuth redirects (e.g. "https://api.example.com"). Falls back to VITE_API_BASE origin or window.location.origin */
  readonly VITE_API_URL?: string;
  readonly BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
