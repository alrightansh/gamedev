# ADR-0006: Keycloak identity with a backend-for-frontend

- **Status:** Proposed (accepted on Phase 0 approval)
- **Phase:** 0 (implemented in Phase 2)
- **Deciders:** Project owner, engineering lead, security owner
- **Related:** `technical/ACCOUNT_ARCHITECTURE.md` (authoritative detail); `technical/SECURITY_ARCHITECTURE.md`; ADR-0004, ADR-0005

## Context

The brief requires a dedicated identity service built on established standards, with email/password, verification, recovery, Google and Discord sign-in, passkeys, optional MFA, recovery codes and session/device management — and forbids custom password cryptography or bespoke protocols. Browser clients must never hold long-lived refresh tokens in JavaScript.

## Decision

- **Keycloak** is the identity provider (OIDC / OAuth 2.0), run as its own container with its own database, configured as code (`infrastructure/keycloak`), version-pinned.
- Browser applications authenticate through a **backend-for-frontend** (`bff` module of platform-api): authorization-code flow with **PKCE**, executed server-side as a confidential client. Access, ID and refresh tokens are stored server-side; the browser receives only an opaque session cookie (`HttpOnly`, `Secure`, `SameSite`), with CSRF protection on state-changing requests.
- platform-api validates tokens (issuer, audience, signature via JWKS, expiry, required claims) and maps the Keycloak subject to an internal account id. **Authorization data (roles, ownership, balances) is never taken from the client.**
- Staff authenticate in a **separate realm/client** with mandatory MFA for the admin portal.
- The game server does not participate in OIDC: it accepts **short-lived, single-use session tickets** minted by platform-api for an authenticated session (ADR-0004).
- Credential handling, MFA, passkeys, social login, brute-force detection and account recovery are delegated to Keycloak features rather than re-implemented.

Exact flows, cookie attributes, session lifetimes, revocation and domain layout are specified in `ACCOUNT_ARCHITECTURE.md`.

## Alternatives considered

- **Custom authentication** — explicitly prohibited; high risk.
- **Managed identity SaaS (Auth0, Cognito, Clerk, etc.)** — less operational work, but per-MAU pricing scales badly for free-to-play and increases lock-in. Because applications depend only on standard OIDC, switching remains possible.
- **SPA holding tokens in the browser (public client)** — simpler, but exposes tokens to XSS and contradicts the refresh-token requirement.
- **Other self-hosted IdPs (Ory, Authentik, Zitadel)** — viable; Keycloak chosen for maturity, WebAuthn/MFA breadth and documentation.

## Consequences

- Strong, standards-based security with little bespoke code.
- Keycloak is a stateful system to operate, upgrade and back up.
- The BFF adds a hop and server-side session storage; all browser APIs must be same-site with the portals/game.
- Custom account-portal UX must work through Keycloak's supported APIs and flows.

## Verification

- Automated test that no token is present in `localStorage`, `sessionStorage` or non-HttpOnly cookies.
- Integration tests with a real Keycloak (Testcontainers) for login, refresh rotation, logout and revocation.

## Revisit when

Operating Keycloak consumes disproportionate effort, or a required feature is unavailable; evaluate a managed OIDC provider behind the same BFF.
