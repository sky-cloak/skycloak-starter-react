export interface AuthConfig {
  issuer: string;
  clientId: string;
  redirectUri: string;
  postLogoutRedirectUri: string;
}

type Env = Record<string, string | undefined>;

// Reads the issuer and client ID from the build environment (see .env.example).
// Failing early with the variable name beats a sign-in redirect to nowhere.
export function loadConfig(
  env: Env = import.meta.env as Env,
  origin: string = window.location.origin,
): AuthConfig {
  const issuer = env.VITE_SKYCLOAK_ISSUER?.trim().replace(/\/+$/, "");
  const clientId = env.VITE_SKYCLOAK_CLIENT_ID?.trim();

  const missing = [
    !issuer && "VITE_SKYCLOAK_ISSUER",
    !clientId && "VITE_SKYCLOAK_CLIENT_ID",
  ].filter(Boolean);
  if (missing.length > 0) {
    throw new Error(
      `Missing ${missing.join(" and ")}. Copy .env.example to .env and set them.`,
    );
  }

  return {
    issuer: issuer as string,
    clientId: clientId as string,
    redirectUri: `${origin}/`,
    postLogoutRedirectUri: `${origin}/`,
  };
}
