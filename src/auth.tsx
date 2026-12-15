import { User, UserManager, WebStorageStateStore } from "oidc-client-ts";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthConfig } from "./config";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

// Authorization code with PKCE (S256) as a public client: no client secret.
export function createUserManager(config: AuthConfig): UserManager {
  return new UserManager({
    authority: config.issuer,
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    post_logout_redirect_uri: config.postLogoutRedirectUri,
    response_type: "code",
    scope: "openid profile email",
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  });
}

function isCallback(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.has("state") && (params.has("code") || params.has("error"));
}

// The redirect callback can only be processed once: the stored state is
// removed on first use. Effects run twice under React StrictMode, so share one
// in-flight callback per manager.
const pendingCallbacks = new WeakMap<UserManager, Promise<User | null>>();

function handleCallback(manager: UserManager): Promise<User | null> {
  const pending = pendingCallbacks.get(manager);
  if (pending) return pending;
  const run = (async () => {
    try {
      return (await manager.signinCallback()) ?? null;
    } finally {
      // Drop the code, state and error from the address bar, even on failure,
      // so a reload does not replay a spent callback.
      window.history.replaceState({}, document.title, window.location.pathname);
      pendingCallbacks.delete(manager);
    }
  })();
  pendingCallbacks.set(manager, run);
  return run;
}

export function AuthProvider({
  manager,
  children,
}: {
  manager: UserManager;
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const finish = (u: User | null) => {
      if (active) {
        setUser(u);
        setLoading(false);
      }
    };
    const fail = (e: unknown) => {
      if (active) {
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      }
    };

    const start = async () => {
      if (pendingCallbacks.has(manager) || isCallback()) {
        return handleCallback(manager);
      }
      return manager.getUser();
    };
    start().then(finish, fail);

    const onLoaded = (u: User) => setUser(u);
    const onUnloaded = () => setUser(null);
    manager.events.addUserLoaded(onLoaded);
    manager.events.addUserUnloaded(onUnloaded);
    return () => {
      active = false;
      manager.events.removeUserLoaded(onLoaded);
      manager.events.removeUserUnloaded(onUnloaded);
    };
  }, [manager]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      error,
      signIn: () => manager.signinRedirect(),
      signOut: () => manager.signoutRedirect(),
    }),
    [manager, user, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
