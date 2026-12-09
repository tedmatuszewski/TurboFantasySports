import { inject, ref } from "vue";

const authKey = Symbol("auth");
const localEmail = "ted.matuszewski@outlook.com";
let routeGuard = () => true;

function isLocalhost() {
  // The Bolt preview proxies the dev server through a non-localhost origin,
  // so hostname checks fail there. import.meta.env.DEV is true for any dev
  // server run (vite serve) and false for production builds.
  return import.meta.env.DEV;
}

function createLocalAuth() {
  return {
    isAuthenticated: ref(true),
    isLoading: ref(false),
    error: ref(null),
    user: ref({
      sub: `local|${localEmail}`,
      name: "Ted Matuszewski",
      email: localEmail,
      nickname: "ted.matuszewski",
      email_verified: true,
      updated_at: new Date().toISOString()
    }),
    login: async () => {},
    logout: async () => {}
  };
}

export async function installAuth(app, config) {
  let auth;

  if (isLocalhost()) {
    auth = createLocalAuth();
    routeGuard = () => true;
  } else {
    const { createAuth0, createAuthGuard } = await import("@auth0/auth0-vue");
    const auth0 = createAuth0({
      domain: config.auth0.domain,
      clientId: config.auth0.clientId,
      authorizationParams: {
        redirect_uri: window.location.origin
      }
    });

    app.use(auth0);
    auth = {
      isAuthenticated: auth0.isAuthenticated,
      isLoading: auth0.isLoading,
      error: auth0.error,
      user: auth0.user,
      login: () => auth0.loginWithRedirect(),
      logout: () => auth0.logout({
        logoutParams: {
          returnTo: window.location.origin
        }
      })
    };
    routeGuard = createAuthGuard(app);
  }

  app.provide(authKey, auth);
  return auth;
}

export function useAuth() {
  const auth = inject(authKey);

  if (!auth) {
    throw new Error("Authentication has not been installed.");
  }

  return auth;
}

export function requireAuth(to, from) {
  return routeGuard(to, from);
}
