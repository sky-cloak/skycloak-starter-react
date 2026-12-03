import { describe, expect, it } from "vitest";
import { loadConfig } from "./config";

const origin = "http://localhost:5173";

describe("loadConfig", () => {
  it("reads the issuer and client ID and derives the redirect URIs", () => {
    const config = loadConfig(
      {
        VITE_SKYCLOAK_ISSUER: "https://acme.dev.skycloakid.com/",
        VITE_SKYCLOAK_CLIENT_ID: "abc123",
      },
      origin,
    );
    expect(config).toEqual({
      issuer: "https://acme.dev.skycloakid.com",
      clientId: "abc123",
      redirectUri: "http://localhost:5173/",
      postLogoutRedirectUri: "http://localhost:5173/",
    });
  });

  it("names every missing variable", () => {
    expect(() => loadConfig({}, origin)).toThrow(
      /VITE_SKYCLOAK_ISSUER and VITE_SKYCLOAK_CLIENT_ID/,
    );
  });
});
