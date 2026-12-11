# skycloak-starter-react

A Vite + React single page app that signs in with the authorization code flow and PKCE as a public client (no client secret). It shows sign in, sign out and the signed-in user, and uses [oidc-client-ts](https://github.com/authts/oidc-client-ts).

## Use the template

On [GitHub](https://github.com/sky-cloak/skycloak-starter-react), select **Use this template**, then **Create a new repository**.

## Run it

1. `cp .env.example .env` and set `VITE_SKYCLOAK_ISSUER` and `VITE_SKYCLOAK_OAUTH_ID` (see below).
2. `npm install`
3. `npm run dev`, then open http://localhost:5173.

In your project, register a public application (authorization code with PKCE) with the redirect URI `http://localhost:5173/` and the same value as a post logout redirect URI.

| Variable | Meaning |
|---|---|
| `VITE_SKYCLOAK_ISSUER` | Issuer of your project, `https://{project}.{region}.skycloakid.com`, no trailing slash |
| `VITE_SKYCLOAK_OAUTH_ID` | OAuth ID of the public application, sent as `client_id` at sign-in |

Both values are public. Never add a client secret to a browser app.

## Scripts

- `npm run dev`: start the dev server
- `npm run build`: type check and build to `dist/`
- `npm test`: run the tests

## Open in

Open this repository in an AI coding tool:

- [Lovable](https://lovable.dev/?autosubmit=true#prompt=Import%20and%20build%20on%20https%3A%2F%2Fgithub.com%2Fsky-cloak%2Fskycloak-starter-react)
- [Bolt](https://bolt.new/~/github.com/sky-cloak/skycloak-starter-react)
- [v0](https://v0.app/?q=Import%20and%20build%20on%20https%3A%2F%2Fgithub.com%2Fsky-cloak%2Fskycloak-starter-react)
- [Replit](https://replit.com/github/sky-cloak/skycloak-starter-react)

Set the two environment variables in the tool's secrets or environment settings, and add the tool's preview URL as a redirect URI and post logout redirect URI on your application.

## For AI coding tools

See [AGENTS.md](AGENTS.md).
