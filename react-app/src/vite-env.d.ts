/// <reference types="vite/client" />

/** Variáveis do arquivo .env (ver .env.example). */
interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_USE_MOCK?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
