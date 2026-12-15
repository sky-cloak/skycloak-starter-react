import { StrictMode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { User, UserManager } from "oidc-client-ts";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { AuthProvider, createUserManager } from "./auth";

function fakeManager(user: Partial<User> | null) {
  return {
    getUser: vi.fn().mockResolvedValue(user),
    signinCallback: vi.fn().mockResolvedValue(user),
    signinRedirect: vi.fn().mockResolvedValue(undefined),
    signoutRedirect: vi.fn().mockResolvedValue(undefined),
    events: {
      addUserLoaded: vi.fn(),
      removeUserLoaded: vi.fn(),
      addUserUnloaded: vi.fn(),
      removeUserUnloaded: vi.fn(),
    },
  };
}

function renderApp(manager: ReturnType<typeof fakeManager>) {
  render(
    <AuthProvider manager={manager as unknown as UserManager}>
      <App />
    </AuthProvider>,
  );
}

afterEach(() => window.history.replaceState({}, "", "/"));

describe("App", () => {
  it("offers sign in when signed out", async () => {
    const manager = fakeManager(null);
    renderApp(manager);
    fireEvent.click(await screen.findByRole("button", { name: "Sign in" }));
    expect(manager.signinRedirect).toHaveBeenCalled();
  });

  it("shows the signed-in user and signs out", async () => {
    const manager = fakeManager({ profile: { name: "Ada Lovelace" } } as Partial<User>);
    renderApp(manager);
    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(manager.signoutRedirect).toHaveBeenCalled();
  });

  it("completes the redirect and cleans the address bar", async () => {
    window.history.replaceState({}, "", "/?code=c&state=s");
    const manager = fakeManager({ profile: { email: "ada@example.com" } } as Partial<User>);
    renderApp(manager);
    expect(await screen.findByText("ada@example.com")).toBeInTheDocument();
    expect(manager.signinCallback).toHaveBeenCalled();
    expect(window.location.search).toBe("");
  });

  it("processes the redirect callback once under StrictMode", async () => {
    window.history.replaceState({}, "", "/?code=c&state=s");
    const manager = fakeManager({ profile: { name: "Ada Lovelace" } } as Partial<User>);
    render(
      <StrictMode>
        <AuthProvider manager={manager as unknown as UserManager}>
          <App />
        </AuthProvider>
      </StrictMode>,
    );
    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    expect(manager.signinCallback).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("clears the address bar when the callback fails", async () => {
    window.history.replaceState({}, "", "/?code=c&state=s");
    const manager = fakeManager(null);
    manager.signinCallback.mockRejectedValue(new Error("No matching state found in storage"));
    renderApp(manager);
    expect(await screen.findByRole("alert")).toHaveTextContent("No matching state");
    expect(window.location.search).toBe("");
  });

  it("shows an error when sign in cannot start", async () => {
    const manager = fakeManager(null);
    manager.signinRedirect.mockRejectedValue(new Error("Failed to fetch discovery document"));
    renderApp(manager);
    fireEvent.click(await screen.findByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("discovery document");
  });
});

describe("createUserManager", () => {
  it("is a public client using the code flow with no secret", () => {
    const manager = createUserManager({
      issuer: "https://acme.dev.skycloakid.com",
      clientId: "abc123",
      redirectUri: "http://localhost:5173/",
      postLogoutRedirectUri: "http://localhost:5173/",
    });
    expect(manager.settings.response_type).toBe("code");
    expect(manager.settings.client_secret).toBeUndefined();
    expect(manager.settings.client_id).toBe("abc123");
    expect(manager.settings.authority).toBe("https://acme.dev.skycloakid.com");
  });
});
