/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SKYCLOAK_ISSUER?: string;
  readonly VITE_SKYCLOAK_CLIENT_ID?: string;
}
