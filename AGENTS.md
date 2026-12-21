# Instructions for AI coding tools

This is a Vite + React single page app that signs in with [oidc-client-ts](https://github.com/authts/oidc-client-ts). Keep changes small and keep the sign-in flow as it is.

## Configuration

Set two environment variables (locally in `.env`, copied from `.env.example`; in a hosted tool, in its secrets or environment settings):

- `VITE_SKYCLOAK_ISSUER`: the issuer of the project, in the form `https://{project}.{region}.skycloakid.com`, with no trailing slash.
- `VITE_SKYCLOAK_CLIENT_ID`: the client ID of the public application, sent as `client_id` at sign-in.

Both values are public. They are read in `src/config.ts`, and the app fails early with the variable name when one is missing.

## Sign-in

The app is a public client. It uses the authorization code flow with PKCE and never holds a client secret. Do not add a client secret, a `client_secret` option or a secret environment variable to this app, and do not switch to the implicit flow.

## Redirect URIs

Register these on the application in your project:

- Redirect URI: the app's origin with a trailing slash, for example `http://localhost:5173/` for local development.
- Post logout redirect URI: the same value.

In a hosted AI coding tool, also register the tool's preview URL (its origin with a trailing slash) as both a redirect URI and a post logout redirect URI. The app builds both URIs from `window.location.origin`, so every origin it runs on has to be registered.

## Commands

- `npm install`: install dependencies
- `npm run dev`: start the dev server at http://localhost:5173
- `npm run build`: type check and build to `dist/`
- `npm test`: run the app tests
- `npm run test:readme`: check the starter README links. CI runs this only in the starter repository.

Run `npm run build` and `npm test` before finishing a change.

## Conventions

- Say "project" in text and code comments, for the thing the issuer belongs to.
- Keep README links to files relative and pointing at files that exist.
