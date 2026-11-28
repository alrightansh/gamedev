# THORNWAKE — Account & Identity Architecture

> **Status:** Design v0.1 (Phase 0, awaiting approval). Nothing here is built. Target phase for the core: **Phase 2**; commerce parts Phase 7; admin parts Phase 8.
> **Related:** `SECURITY_ARCHITECTURE.md` (threats and controls), `DATABASE_DESIGN.md` (tables), `TECHNICAL_ARCHITECTURE.md` (processes, deployment).

---

## 1. Goals and non-goals

**Goals**
- A dedicated identity service based on OpenID Connect / OAuth 2.0 (Keycloak). No custom password handling, no invented protocol.
- Clear separation of eight concerns, even while most of them run in one process.
- Browser JavaScript never holds a refresh token and, for the web apps, never holds any token.
- The account portal is a product in its own right, separate from the in-game HUD.
- Works on one small node; splits cleanly later.

**Non-goals (now)**
- Native or console clients, third-party API access, player-to-player trading, guilds. Each would need its own client registration and threat review.

## 2. The eight concerns

| # | Concern | Runs in | Owns (data) | May call | Must never |
|---|---|---|---|---|---|
| 1 | **Identity provider** | Keycloak (own process, own database) | Credentials, MFA secrets, passkeys, federated identity links, IdP sessions, verification and reset tokens | Email delivery | Know about characters, items or purchases |
| 2 | **Account management API** | platform-api · `account` module (includes the BFF) | `account` schema: account record (maps IdP subject → account id), status and sanctions, web sessions, known devices, privacy settings, consents, export and deletion requests | Keycloak (OIDC back-channel, Account/Admin REST with a scoped service account); audit | Store or see passwords; grant gameplay value |
| 3 | **Player profile service** | platform-api · `player` module | `player` schema: profile, display name, friends, blocks, achievements, playtime, season progress, reports | account (status lookup), character (roster summary via interface) | Expose email, IP or status reasons to other players |
| 4 | **Game session service** | game-server (Colyseus) + platform-api · `player` module, `session` sub-area | Session tickets, parties, dungeon runs and participants (`player` schema); live room state (memory only) | character and inventory through the **internal API** | Trust client-declared identity, stats or rewards |
| 5 | **Character persistence service** | platform-api · `character` module | `character` schema: characters, stats, progression, skills, quest states, narrative decisions and flags, faction reputation, boss encounters | inventory (equipment summary), content (definitions) | Modify inventories or balances directly |
| 6 | **Inventory service** | platform-api · `inventory` module | `inventory` schema: item instances, affixes, equipment, wallets, currency ledger, item ledger, idempotency keys | content (definitions) | Accept item or currency creation from a player-facing endpoint |
| 7 | **Payment & entitlement service** | platform-api · `commerce` module | `commerce` schema: catalogue, purchases, payment events, entitlements, subscriptions | Payment provider; player (cosmetic unlock notification) | Store card data; grant combat items or power |
| 8 | **Administrative service** | platform-api · `admin` module, served on a separate listener/hostname | `admin` schema: staff directory mirror, pending approvals, support cases; writes `audit` | Every module **through its interface only** | Write other modules' tables directly; authenticate with the player realm |

### 2.1 Module rules inside platform-api

- A module exposes a TypeScript interface (`AccountService`, `InventoryService`, …). Other modules import only that interface. An ESLint boundary rule forbids deep imports.
- A module has its own PostgreSQL role and connection pool. No module issues SQL against another module's schema. Cross-module reads go through the interface.
- A transaction never spans modules implicitly. Where one business operation needs two modules (for example quest completion → reward), the owning module of the *value* (inventory) performs its part idempotently, keyed by the cause (quest completion id), so the operation is safe to retry. See `DATABASE_DESIGN.md` §8.
- Module-to-module calls carry an explicit **actor context** (`{ kind: 'player' | 'service' | 'staff', accountId?, staffId?, scopes, requestId }`). Authorization is evaluated in the callee.
- Splitting a module into its own service later means replacing the in-process interface with an HTTP client using service tokens (§5.7). No schema or contract change.

### 2.2 Identifiers

| Identifier | Format | Scope |
|---|---|---|
| `account_id` | UUIDv7 | Internal primary identity everywhere in our database |
| `idp_subject` | Keycloak user id (`sub`) | Only in `account.accounts`; mapping to `account_id` is one-to-one |
| `public_id` | 12-char base32 random | Shown in URLs and support tickets; safe to share |
| Display name | `Name#1234` (name + 4-digit discriminator) | Public; unique on normalised form |
| `character_id` | UUIDv7 | Internal; exposed to its owner and party members |

Email is never used as an identifier outside Keycloak and the `account` module.

## 3. Hosts, clients and realms

| Host (placeholder domain) | Serves | Notes |
|---|---|---|
| `play.example` | game-client (static) + `/api` → platform-api | Player BFF cookie scoped to this host |
| `account.example` | account-portal (static) + `/api` → platform-api | Separate BFF cookie; SSO through Keycloak |
| `id.example` | Keycloak | Login, registration, reset, MFA pages (themed) |
| `gs.example` (later `gs-N`) | game-server WebSocket | Authenticated by session ticket |
| `admin.example` | admin-portal + admin API | Restricted network; staff realm only |
| *(no public host)* | platform-api `/internal/*` | Private network only |

### 3.1 Realm `thornwake` (players)

| Setting | Value |
|---|---|
| Registration | Enabled; email as username; email verification **required** before first session |
| Login with email | Yes; duplicate emails not allowed |
| Password policy | Length ≥ 12; not email/username; deny-list; hashing per `SECURITY_ARCHITECTURE.md` §6.2 |
| Brute-force detection | On; temporary lockout; max failures 5; wait increment doubling to a 15-minute maximum; failure reset 12 h; quick-login check on |
| Access token lifespan | 5 min |
| SSO session idle / max | 30 min idle (extended by refresh) / 30 days max with "remember me", 12 h without |
| Refresh tokens | Rotation on; reuse count 0 (reuse revokes) |
| Required actions available | Verify Email, Update Password, Configure OTP, WebAuthn Register (passwordless), Recovery Authentication Codes, Terms and Conditions |
| Events | Login and admin events enabled, exported to platform-api (`audit.security_events`) via event listener or polling |
| Email | SMTP through a transactional provider; SPF/DKIM/DMARC configured |
| Theme | Custom THORNWAKE theme; title from configuration (working name) |

**Clients**

| Client id | Type | Flow | Redirect URIs | Purpose |
|---|---|---|---|---|
| `tw-play-bff` | Confidential | Authorization code + PKCE (S256) | `https://play.example/api/auth/callback` | BFF for the game client |
| `tw-account-bff` | Confidential | Authorization code + PKCE (S256) | `https://account.example/api/auth/callback` | BFF for the account portal |
| `tw-platform-api` | Bearer-only resource | — | — | Audience for user access tokens |
| `tw-game-server` | Confidential, service account | Client credentials | — | Calls the internal API |
| `tw-account-admin` | Confidential, service account | Client credentials | — | Scoped Keycloak Admin REST access for the `account` module |

Implicit flow, password grant (direct access grants) and wildcard redirect URIs are disabled on every client. PKCE is enforced at the client policy level. Front-channel and back-channel logout URLs are registered for both BFF clients.

**Client scopes**

| Scope | Granted to | Adds |
|---|---|---|
| `openid`, `email`, `profile` (minimal) | BFF clients | `sub`, `email`, `email_verified` |
| `tw.player` | BFF clients | `aud: tw-platform-api` |
| `tw.stepup` | BFF clients on demand | Requests `acr` level 2 (recent re-authentication) |
| `internal.session` | `tw-game-server` | Consume tickets, load character snapshot, report presence |
| `internal.rewards` | `tw-game-server` | Commit rewards and run results |
| `kc.users.manage-own-module` | `tw-account-admin` | Fine-grained Admin REST: logout user, set required actions, enable/disable, delete user, list federated identities and credentials (metadata only) |

**Realm roles:** `player` (default). No administrative role exists in this realm. Game roles (party leader, etc.) are application state, not token claims.

**Authentication flows**

- *Browser flow:* cookie → identity-provider redirector (optional) → username form → **conditional**: passkey (WebAuthn passwordless) *or* password → conditional OTP / recovery code if the user has configured a second factor.
- *Registration flow:* email + password (or passkey) → terms acceptance → age-gate attribute (⚖ pending legal review) → verify email.
- *Reset credentials:* email → single-use link (15 min) → new password → all sessions revoked. If MFA is configured it is still required after reset.
- *First broker login (Google/Discord):* if the provider reports a **verified** email that matches an existing account, the user must authenticate to the existing account before linking (no automatic linking by email). If the email is unverified, Keycloak verifies it.
- *Step-up:* an `acr`-conditional sub-flow that forces re-authentication (`max_age=300`) for sensitive operations.

**Second factors and passkeys**

| Method | Notes |
|---|---|
| TOTP | Optional; standard 6-digit / 30 s |
| WebAuthn passkey (passwordless) | Optional; resident keys preferred; user verification required; multiple credentials per account with labels |
| WebAuthn as second factor | Optional alternative to TOTP |
| Recovery codes | Generated when the first second factor is enabled; shown once; single use; regenerable (invalidates the old set) |
| Email OTP | Not offered as MFA (mailbox is already the recovery channel) |

**Identity providers:** Google (OIDC) and Discord (OAuth 2.0 social provider — built-in if the deployed Keycloak version ships it, otherwise a maintained extension; decided by ADR). Scopes limited to identity and email. Provider tokens are **not** stored (`storeToken` off). Additional providers are added only with a commercial justification and a privacy review.

### 3.2 Realm `thornwake-staff` (administration)

Separate realm so that no player-realm token, client or misconfiguration can confer staff access. No self-registration, no social login, MFA mandatory (WebAuthn preferred), 8 h absolute / 30 min idle sessions. One client, `tw-admin-bff` (confidential, code + PKCE). Roles mirror `SECURITY_ARCHITECTURE.md` §10.2. Accounts are created by a Super or Security Administrator with dual approval.

### 3.3 Configuration as code

Both realms are defined in version-controlled realm export files (secrets excluded) and applied by an idempotent import job. A CI check diffs the running staging realm against the repository. Manual changes in the Keycloak console are forbidden in staging and production.

## 4. The BFF pattern

The `account` module of platform-api is the backend-for-frontend for both web apps. The browser holds one opaque cookie. All tokens stay on the server.

### 4.1 Cookies

| Cookie | Attributes | Lifetime | Content |
|---|---|---|---|
| `__Host-tw_sid` | `Secure; HttpOnly; SameSite=Lax; Path=/` (host-only by the `__Host-` prefix) | Session max (see below) | 256-bit random id (base64url). Server stores only its SHA-256 |
| `__Host-tw_pre` | `Secure; HttpOnly; SameSite=Lax; Path=/` | 10 min | Encrypted `{state, nonce, pkce_verifier, return_to}` for one login attempt |

There is no cookie readable by JavaScript. The CSRF token is delivered in the body of `GET /api/auth/session` and held in memory by the app.

### 4.2 Server-side session (`account.web_sessions`)

Fields (full DDL in `DATABASE_DESIGN.md` §4.1): session id hash, account id, app (`play` / `account`), Keycloak session id (`sid`), encrypted refresh token with key id, access-token expiry, CSRF secret, `acr` and `auth_time`, created / last seen / idle expiry / absolute expiry, IP (truncated), user agent, device id, revoked-at and reason.

- **Idle timeout:** 30 min for `account`, 12 h for `play` (a dungeon run must not log the player out; the game-server connection is independent of the cookie once joined).
- **Absolute timeout:** 12 h, or 30 days with "remember me".
- **Rotation:** new session id at login, at step-up and every 24 h of use; the old id stays valid for 60 s to cover in-flight requests.
- Sessions are stored in PostgreSQL. A small in-process cache (≤ 30 s) may front reads; revocation publishes an invalidation.

### 4.3 Request handling

1. Read `__Host-tw_sid`, hash, load session; reject if missing, revoked, expired.
2. Load account status (cached ≤ 30 s). `suspended` / `banned` / `deletion_pending` restrict the session to the status and appeal endpoints.
3. For non-GET: check `Origin`, `X-TW-CSRF`, content type.
4. If the access token is within 60 s of expiry: lock the session row, refresh at Keycloak, store the rotated refresh token, release. On `invalid_grant` end the session.
5. Build the actor context from the **session row** (account id) — not from anything in the request body — and dispatch to the module.

The BFF does not proxy arbitrary requests to Keycloak and never returns a token to the browser.

### 4.4 Token validation

Performed wherever a JWT is accepted: the BFF callback (ID token), the internal API (service tokens), and platform-api if it ever accepts bearer tokens from a non-browser client.

| Check | Rule |
|---|---|
| Signature | Verified against the realm JWKS; algorithm allow-list (`RS256` or `ES256` as configured — exactly one); `none` and HMAC algorithms rejected; unknown `kid` triggers a rate-limited JWKS refetch |
| `iss` | Exact match with the configured realm issuer URL |
| `aud` | Must contain the expected audience (`tw-platform-api` for user tokens, `platform-internal` for service tokens, the client id for ID tokens) |
| `azp` | Must be an expected client for that endpoint |
| `exp`, `nbf`, `iat` | Enforced with ≤ 30 s clock skew |
| `typ` | `Bearer` for access tokens, `ID` for ID tokens; refresh tokens are never accepted as bearer |
| `nonce` | ID token nonce equals the pre-login cookie value |
| `email_verified` | Must be `true` before an account record is provisioned |
| `acr` / `auth_time` | Checked for step-up-protected operations |
| `scope` / roles | Endpoint-specific; roles in a player-realm token are never interpreted as staff roles |
| `sub` | Mapped to `account_id` via `account.accounts.idp_subject`; no other claim is used for identity |

## 5. Flows

### 5.1 Registration and email verification

```mermaid
sequenceDiagram
  autonumber
  actor U as Player
  participant W as Web app (play / account)
  participant B as BFF (account module)
  participant K as Keycloak
  participant M as Email provider
  U->>W: Click "Create account"
  W->>B: GET /api/auth/login?mode=register
  B-->>U: Set __Host-tw_pre; 302 to Keycloak registration (code + PKCE)
  U->>K: Submit email + password (or passkey), accept terms
  K-->>U: "Check your email" (same page whether or not the email exists)
  K->>M: Verification link (or "you already have an account" notice)
  U->>K: Open verification link
  K-->>U: 302 back to /api/auth/callback?code&state
  U->>B: GET /api/auth/callback
  B->>K: Exchange code + verifier (back-channel)
  K-->>B: ID, access, refresh tokens
  B->>B: Validate tokens; email_verified = true
  B->>B: Provision account row (idp_subject → account_id), default privacy settings, security event
  B-->>U: Set __Host-tw_sid; 302 to display-name setup
  U->>W: Choose display name
  W->>B: POST /api/profile (CSRF)
  B-->>W: Profile created
```

### 5.2 Login (authorization code + PKCE)

```mermaid
sequenceDiagram
  autonumber
  actor U as Player
  participant W as Web app
  participant B as BFF
  participant K as Keycloak
  U->>W: Open app
  W->>B: GET /api/auth/session
  B-->>W: 401 (no session)
  W->>B: GET /api/auth/login?return_to=/play
  B->>B: Generate state, nonce, code_verifier; validate return_to against allow-list
  B-->>U: Set __Host-tw_pre; 302 /authorize?response_type=code&code_challenge=S256…
  U->>K: Authenticate (passkey, or password + optional second factor, or Google/Discord)
  K-->>U: 302 /api/auth/callback?code&state
  U->>B: GET /api/auth/callback
  B->>B: Compare state with __Host-tw_pre
  B->>K: POST /token (code, code_verifier, client auth)
  K-->>B: Tokens
  B->>B: Validate ID token (iss, aud, sig, exp, nonce)
  B->>B: Create web_session; encrypt refresh token; record device + security event
  B-->>U: Clear __Host-tw_pre; set __Host-tw_sid; 302 return_to
  W->>B: GET /api/auth/session
  B-->>W: { account public_id, display name, csrf, flags }
```

A login from a device not seen before sends a "new sign-in" email.

### 5.3 Token refresh (invisible to the browser)

```mermaid
sequenceDiagram
  autonumber
  participant W as Web app
  participant B as BFF
  participant D as PostgreSQL
  participant K as Keycloak
  W->>B: Any /api request with cookie
  B->>D: Load session; access token near expiry?
  B->>D: SELECT … FOR UPDATE on session row
  B->>K: POST /token (grant_type=refresh_token)
  alt success
    K-->>B: New access + rotated refresh token
    B->>D: Store new encrypted refresh token, expiry; COMMIT
    B-->>W: Normal response
  else invalid_grant (expired, revoked or reused)
    B->>D: Revoke session (reason); security event if reuse
    B-->>W: 401; clear cookie
  end
```

### 5.4 Logout and session revocation

```mermaid
sequenceDiagram
  autonumber
  actor U as Player
  participant W as Web app
  participant B as BFF
  participant K as Keycloak
  participant G as game-server
  alt Sign out this device
    U->>W: Sign out
    W->>B: POST /api/auth/logout (CSRF)
    B->>B: Revoke this web_session
    B->>K: End IdP session (end_session / logout with refresh token)
    B-->>W: Clear cookie
  else Revoke another session or "sign out everywhere"
    U->>W: Sessions page → revoke
    W->>B: DELETE /api/account/sessions/{id} | POST /api/account/sessions/revoke-all (step-up)
    B->>B: Revoke row(s)
    B->>K: Admin REST: logout user session(s)
    B->>G: Internal event: drop connections for account
  end
  Note over K,B: Back-channel logout from Keycloak (admin action, password change) also removes matching web_sessions by sid
```

### 5.5 Linking a login provider

```mermaid
sequenceDiagram
  autonumber
  actor U as Player
  participant P as Account portal
  participant B as BFF
  participant K as Keycloak
  participant X as Google / Discord
  U->>P: Security → Linked accounts → "Link Discord"
  P->>B: POST /api/account/links/discord (CSRF)
  B->>B: Require step-up (auth_time ≤ 5 min) else 403 step_up_required
  B-->>P: Redirect URL for Keycloak account-linking (client-initiated)
  U->>K: Follow redirect (existing SSO session)
  K->>X: OAuth authorization
  X-->>K: Provider identity
  K->>K: Reject if that provider identity is linked to another user
  K-->>U: 302 back to portal
  P->>B: GET /api/account/links
  B->>K: List federated identities
  B->>B: Security event + notification email
  B-->>P: Updated list
```

Unlinking requires step-up and is refused if it would leave the account with no usable login method.

### 5.6 Joining a game room (single-use session ticket)

```mermaid
sequenceDiagram
  autonumber
  participant C as Game client
  participant B as BFF / player module
  participant D as PostgreSQL
  participant G as game-server (Colyseus)
  participant I as platform-api internal API
  C->>B: POST /api/session/tickets { characterId, intent } (cookie + CSRF)
  B->>B: Check account status; character belongs to account; no conflicting live session
  B->>D: INSERT ticket (hash, account, character, intent, expires in 60 s)
  B-->>C: { ticket, gameServerUrl }
  C->>G: WSS joinOrCreate(room, { ticket })
  G->>G: Check Origin
  G->>I: POST /internal/session/tickets/consume { ticket } (service token, scope internal.session)
  I->>D: UPDATE … SET consumed_at = now() WHERE hash = ? AND consumed_at IS NULL AND expires_at > now() RETURNING …
  alt one row
    I-->>G: { accountId, characterId, intent, character snapshot, entitlement cosmetics }
    G-->>C: Seat granted; reconnection token
  else no row
    I-->>G: 409
    G-->>C: Close 4401
  end
```

- The ticket is 256 random bits, returned once, stored hashed, valid 60 s, single use (the atomic UPDATE is the guarantee).
- `intent` is one of: create private party, join by invite code, matchmake, rejoin run `{runId}`.
- One live game connection per account (configurable); a new join for the same account displaces the old one.
- Reconnection inside the Colyseus reconnection window uses the room's reconnection token; outside it, a new ticket with `rejoin` intent.
- Long sessions: the game-server re-validates account status on a timer and on revocation events; it does not depend on the web cookie staying alive.

### 5.7 Service-to-service authentication

- game-server obtains a client-credentials access token (5 min) for audience `platform-internal`, caches it until shortly before expiry, and sends it as a bearer token on `/internal/*`.
- The internal API validates per §4.4 and checks scope per endpoint. For any call naming an account or character, it additionally checks that the pair is a participant in the named open run.
- `/internal/*` listens on a private interface and is not routed at the edge. Network policy allows only the game-server to reach it.
- mTLS between services is a later hardening step once services are on separate hosts.

### 5.8 Account deletion

```mermaid
sequenceDiagram
  autonumber
  actor U as Player
  participant P as Account portal
  participant B as account module
  participant K as Keycloak
  participant J as Deletion job
  participant O as Other modules
  U->>P: Privacy → Delete account
  P->>B: POST /api/account/deletion (CSRF, step-up, typed confirmation)
  B->>B: Create deletion_request (execute_after = now + 14 d); status = deletion_pending
  B->>B: Revoke all sessions; security event
  B->>K: Disable sign-in to the game (login lands on "deletion pending — cancel?")
  B-->>U: Confirmation email with cancel link
  opt Within 14 days
    U->>B: POST /api/account/deletion/cancel (after re-authentication)
    B->>B: status = active; request cancelled
  end
  J->>B: Due requests
  B->>O: purge(accountId) on player, character, inventory, commerce (each idempotent)
  O-->>B: Done (commerce keeps pseudonymised financial records)
  B->>K: Admin REST: delete user
  B->>B: Reduce account row to tombstone; record completion
```

Active subscriptions must be cancelled (or are cancelled at the provider by the job) before execution. What each module deletes or pseudonymises is specified in `DATABASE_DESIGN.md` §11.

### 5.9 Data export

```mermaid
sequenceDiagram
  autonumber
  actor U as Player
  participant P as Account portal
  participant B as account module
  participant J as Export job
  participant O as Other modules
  participant S as Private object storage
  U->>P: Privacy → Export my data
  P->>B: POST /api/account/exports (CSRF, step-up; limit 1 per 24 h)
  B->>B: Create export_request (queued); security event
  J->>O: exportFor(accountId) on each module (interface call)
  J->>K: Fetch account profile and credential metadata (no secrets)
  J->>S: Write encrypted archive (JSON files + manifest)
  J->>B: status = ready; expires in 7 days
  B-->>U: Email "your export is ready" (no link to the file itself)
  U->>P: Exports page → Download
  P->>B: GET /api/account/exports/{id}/download (session + step-up)
  B-->>U: Short-lived, single-use redirect to the object
```

## 6. Account portal

A React single-page app on `account.example`, visually and technically separate from the in-game HUD. It talks only to its own `/api`. Credential-changing screens are either Keycloak pages (reached by redirect with the relevant action) or portal pages backed by Keycloak's Account REST API through the BFF — a per-feature choice recorded during Phase 2; the default is to redirect to Keycloak for anything that handles a secret.

| Path | Page | Functions | Step-up |
|---|---|---|---|
| `/` | Dashboard | Account status, security checklist (email verified, MFA, passkey, recovery codes), recent security events, characters summary | – |
| `/profile` | Profile | Display name (rate limited changes), profile decoration (cosmetic entitlements), public profile preview | – |
| `/security` | Security overview | Sign-in methods summary, last password change, MFA state | – |
| `/security/password` | Password | Change password (→ Keycloak `UPDATE_PASSWORD`) | ✔ |
| `/security/email` | Email | Change email with verification of the new address; notice and 7-day revert link to the old address | ✔ |
| `/security/mfa` | Two-step verification | Add/remove TOTP, add/remove security key, regenerate recovery codes | ✔ |
| `/security/passkeys` | Passkeys | Register, label, remove | ✔ |
| `/security/links` | Linked accounts | Link/unlink Google, Discord | ✔ |
| `/security/sessions` | Sessions | Active sessions (app, device, approximate location from IP country, last active), revoke one, sign out everywhere | Revoke-all ✔ |
| `/security/devices` | Devices | Known devices, remove (revokes its sessions), rename | ✔ for remove |
| `/security/activity` | Security log | Sign-ins, failures, changes to credentials, links, exports | – |
| `/privacy` | Privacy | Profile visibility, online status, friend requests, leaderboard visibility, analytics and ad consent | – |
| `/privacy/export` | Data export | Request, status, download | ✔ |
| `/privacy/delete` | Delete account | Request, pending state, cancel | ✔ |
| `/purchases` *(Phase 7)* | Purchases | History, receipts, entitlements, subscription status and cancel (provider portal link), spending cap | Cancel ✔ |
| `/status` | Account status | Suspension details, appeal form | – |
| `/support` | Support | Recovery guidance, contact | – |

Registration, login, logout, email verification and account recovery are entered from the portal and from the game but are served by Keycloak with the THORNWAKE theme.

**Security notifications (email):** new device sign-in; password changed; email change requested / completed; second factor added / removed; passkey added / removed; recovery codes regenerated or used; provider linked / unlinked; all sessions revoked; export requested / ready; deletion requested / cancelled / completed; suspension applied / lifted; refresh-token reuse detected. Security notifications cannot be disabled.

## 7. Player profile

Owned by the `player` module. Created on first login after display-name selection.

| Field | Source | Owner sees | Friends see | Other players see | Staff see |
|---|---|---|---|---|---|
| `public_id` | account | ✔ | ✔ | ✔ | ✔ |
| Display name + discriminator | player | ✔ | ✔ | ✔ | ✔ |
| Profile decoration (banner, badge, frame) | commerce entitlements, chosen in player | ✔ | ✔ | ✔ | ✔ |
| Character roster (class, level, appearance) | character | ✔ | per privacy setting | per privacy setting (default: active character only, when in the same party) | ✔ |
| Account creation date | account | ✔ | month and year, if allowed | hidden by default | ✔ |
| Achievement history | player | ✔ | per privacy setting | per privacy setting | ✔ |
| Playtime | player | ✔ | hidden by default | hidden | ✔ |
| Cosmetic collection | commerce | ✔ | equipped only | equipped only | ✔ |
| Friends list | player | ✔ | hidden | hidden | ✔ (audited) |
| Party information | game session | ✔ (own party) | "in a party" if online status shared | hidden | ✔ |
| Online status | game session | ✔ | per privacy setting | hidden | ✔ |
| Account status | account | ✔ (own) | hidden | hidden | ✔ |
| Email, IP, devices, sessions, linked providers, purchases, sanctions and reasons | Keycloak / account / commerce | ✔ (own, in portal) | **never** | **never** | role-gated, audited, masked by default |

Rules:
- Public responses are built from an explicit projection type (`PublicProfile`); database rows are never serialised directly.
- Requests for another player's profile by `public_id` return the same 404 for "does not exist", "private" and "blocked you".
- Blocks are mutual-invisible: neither party can see the other's profile, send requests or be matched together where avoidable.
- Supporter badges are cosmetic and displayed only if the player opts in.

## 8. Devices and sessions

- **Device** = a browser profile, identified by a random device id stored in a long-lived `__Host-tw_dev` cookie (HttpOnly, Secure, SameSite=Lax, 400 days) set at first successful login. It is not a fingerprint and contains no hardware data. Stored server-side as a hash with first-seen, last-seen, user-agent summary and a user-editable label.
- **New device** triggers a notification email and, if the account has a second factor, always requires it (no "trust this device" at launch).
- **Session list** shows web sessions (ours) merged with Keycloak SSO sessions by `sid`, plus any live game connection.
- **Removing a device** revokes its sessions and forgets the device id.
- **Risk signals** recorded for later use (not enforced automatically at launch): country change between consecutive sessions, user-agent change within a session, concurrent sessions from distant IPs.

## 9. Account states, suspension and recovery

```mermaid
stateDiagram-v2
  [*] --> pending_verification: registered
  pending_verification --> active: email verified
  pending_verification --> [*]: expired after 7 days
  active --> suspended: staff action (temporary)
  suspended --> active: expiry or lifted
  active --> banned: staff action (dual approval)
  banned --> active: appeal upheld (dual approval)
  active --> locked: security lock (suspected takeover)
  locked --> active: recovery completed
  active --> deletion_pending: owner request
  deletion_pending --> active: cancelled within 14 days
  deletion_pending --> deleted: job executed
  banned --> deletion_pending: owner request
  deleted --> [*]
```

| State | Web login | Game | Portal access | Purchases |
|---|---|---|---|---|
| `active` | ✔ | ✔ | Full | ✔ |
| `suspended` | ✔ | ✘ | Status, appeal, privacy (export, delete), security | ✘ |
| `banned` | ✔ | ✘ | Status, appeal, privacy | ✘ |
| `locked` | Forced recovery | ✘ | Recovery only | ✘ |
| `deletion_pending` | Cancel page only | ✘ | Cancel | ✘ |

**Suspension process:** staff create a sanction (type, reason code, internal note, player-facing message, start, end, evidence reference) → audit event → account status updated → sessions for the game revoked and live connection dropped → email to the player with reason category and appeal path. Sanctions are rows, not a flag; history is retained. Permanent bans need a second approver. Sanctioned players keep access to export and deletion.

**Self-service recovery**
- Forgot password → Keycloak reset link.
- Lost second factor → recovery code. Each use triggers an email.
- Lost passkey → another passkey or password login.
- Unauthorised email change → revert link sent to the previous address (valid 7 days) restores the old email, revokes sessions and forces a password reset.

**Assisted recovery (support)** — when the player has lost email access or all second factors:
1. Ticket opened from the support page; the player supplies information only the owner should know (previous emails, approximate creation date, purchase references, character names). Support staff see the comparison result, not a free-form verdict.
2. A waiting period (default 7 days) starts; a notice is sent to every address previously associated with the account, any of which can cancel.
3. After the wait, a second staff member approves. The action is limited to: set a new verified email, set required actions (update password, configure OTP), remove a second factor. Staff never set a password.
4. All sessions are revoked; the account is `locked` until the player completes the required actions.
5. Every step is an audit event.

**Suspected takeover:** automatic or manual `locked` state → sessions revoked → owner must pass email verification plus password reset (and second factor if configured) → recent economy activity is flagged for review.

## 10. API surface (sketch)

Paths are relative to the app's own origin. "Session" = valid BFF cookie; all non-GET also require CSRF. "Step-up" = `auth_time` within 5 minutes. All bodies are schema-validated; all list endpoints are paginated.

### 10.1 BFF / auth (`account` module)

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /api/auth/login` | None | Start code + PKCE flow (`mode=login\|register`, `return_to`) |
| `GET /api/auth/callback` | Pre-login cookie | Complete flow, create session |
| `GET /api/auth/session` | Session (401 if none) | Session summary + CSRF token |
| `POST /api/auth/logout` | Session | End this session |
| `POST /api/auth/step-up` | Session | Returns a redirect URL for re-authentication |
| `POST /api/auth/backchannel-logout` | Keycloak-signed logout token | Remove sessions by `sid` |

### 10.2 Account (`account` module)

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /api/account` | Session | Own account: status, email (masked), created date, security checklist |
| `GET /api/account/sessions` · `DELETE /api/account/sessions/{id}` | Session | List / revoke |
| `POST /api/account/sessions/revoke-all` | Session + step-up | Sign out everywhere |
| `GET /api/account/devices` · `PATCH`/`DELETE /api/account/devices/{id}` | Session (+ step-up for delete) | Device management |
| `GET /api/account/links` · `POST`/`DELETE /api/account/links/{provider}` | Session + step-up for writes | Linked providers |
| `GET /api/account/credentials` | Session | Credential metadata (types, labels, created dates) |
| `POST /api/account/credentials/actions` | Session + step-up | Returns Keycloak redirect for a required action (password, OTP, passkey, recovery codes) |
| `POST /api/account/email-change` | Session + step-up | Start email change |
| `GET`/`PUT /api/account/privacy` | Session | Privacy settings and consents |
| `GET /api/account/security-events` | Session | Own security log |
| `POST /api/account/exports` · `GET /api/account/exports` · `GET …/{id}/download` | Session + step-up | Data export |
| `POST /api/account/deletion` · `POST /api/account/deletion/cancel` · `GET /api/account/deletion` | Session + step-up | Deletion request |
| `GET /api/account/status` · `POST /api/account/appeals` | Session | Sanction details, appeal |

### 10.3 Player (`player` module)

| Method & path | Auth | Purpose |
|---|---|---|
| `GET`/`PUT /api/profile` · `POST /api/profile` | Session | Own profile; create with display name |
| `GET /api/display-names/check?name=` | Session, rate limited | Availability |
| `GET /api/players/{publicId}` | Session | Public profile projection |
| `GET /api/friends` · `POST /api/friends/requests` · `POST …/{id}/accept\|decline` · `DELETE /api/friends/{publicId}` | Session | Friends |
| `POST`/`DELETE /api/blocks/{publicId}` | Session | Blocks |
| `POST /api/reports` | Session, rate limited | Report a player |
| `GET /api/achievements` | Session | Own achievements |
| `POST /api/session/tickets` | Session | Issue a game-server ticket |
| `POST /api/parties/invite-codes` · `GET /api/parties/current` | Session | Party helpers outside a room |

### 10.4 Character, inventory (`character`, `inventory` modules) — player-facing

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /api/characters` · `POST /api/characters` · `DELETE /api/characters/{id}` | Session (delete: step-up, soft delete with 7-day restore) | Roster |
| `GET /api/characters/{id}` | Session, owner | Sheet: stats, progression, equipment |
| `GET /api/characters/{id}/journal` | Session, owner | Quest states, decisions, lore discoveries |
| `GET /api/characters/{id}/inventory` | Session, owner | Items and wallet |
| `POST /api/characters/{id}/equipment` | Session, owner; **only outside a live run** | Equip / unequip in hub |
| `POST /api/characters/{id}/crafting` | Session, owner; only outside a live run | Craft / enchant |

There is **no** player-facing endpoint that grants items, currency, experience or quest completion. During a run, equip and consumable use are game-server intents committed through the internal API.

### 10.5 Commerce (`commerce` module, Phase 7)

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /api/store/catalogue` | Session | Cosmetic catalogue and prices |
| `POST /api/store/checkout` | Session | Create purchase + hosted checkout session → redirect URL |
| `GET /api/store/purchases` · `GET …/{id}` | Session | History and status |
| `GET /api/store/entitlements` | Session | Owned cosmetics, supporter status |
| `POST /api/store/subscription/portal` | Session + step-up | Provider-hosted management link |
| `POST /webhooks/payments/{provider}` | Provider signature | Payment events (no cookie, no CORS) |

### 10.6 Internal (`/internal/*`, service token)

| Method & path | Scope | Purpose |
|---|---|---|
| `POST /internal/session/tickets/consume` | `internal.session` | Atomically consume a ticket; returns identity and character snapshot |
| `GET /internal/accounts/{id}/status` | `internal.session` | Status re-check |
| `POST /internal/runs` · `POST /internal/runs/{id}/checkpoint` · `POST /internal/runs/{id}/close` | `internal.rewards` | Dungeon run lifecycle |
| `POST /internal/runs/{id}/rewards` | `internal.rewards` | Commit rewards (idempotency key required) |
| `POST /internal/runs/{id}/character-state` | `internal.rewards` | Persist XP, quest progress, equipment changes, consumable use |
| `POST /internal/presence` | `internal.session` | Online / party presence |

### 10.7 Admin (`admin.example`, staff realm, Phase 8)

Endpoints mirror the capability matrix in `SECURITY_ARCHITECTURE.md` §10.2 (`/admin/players`, `/admin/sanctions`, `/admin/grants`, `/admin/approvals`, `/admin/content`, `/admin/events`, `/admin/purchases`, `/admin/audit`, `/admin/health`). Each requires a permission, a reason where marked, and writes an audit event before returning.

### 10.8 Error contract

`{ "error": { "code": "string", "message": "player-safe text", "requestId": "…" } }`. Codes are stable (`unauthenticated`, `step_up_required`, `forbidden`, `not_found`, `rate_limited`, `conflict`, `validation_failed`, `account_restricted`). No stack traces, SQL or internal identifiers.

## 11. Failure modes

| Failure | Behaviour | Recovery |
|---|---|---|
| Keycloak unavailable | New logins, registrations and credential changes fail with a clear message. Existing web sessions continue until their access token needs refresh; the BFF then allows a short grace (≤ 10 min, read-only for sensitive routes) before returning 401. Live game connections continue. | Health check and alert; Keycloak restart; no data loss |
| JWKS fetch fails | Cached keys used; unknown `kid` → reject | Retry with backoff |
| PostgreSQL unavailable | All API requests fail closed (503). Game rooms keep simulating; reward commits queue in memory with a bounded backlog and retry; if the bound is exceeded the room pauses reward-bearing progress. | Automatic reconnect; idempotent commits make retries safe |
| Email provider down | Verification, reset and notification emails queue and retry; the UI states that email may be delayed. Security notifications are never dropped — retried for 72 h. | Provider failover is a later option |
| Ticket consume called twice concurrently | Exactly one succeeds (atomic UPDATE) | Client requests a new ticket |
| Refresh race across tabs | Serialised by row lock; only one refresh call is made | — |
| Refresh token reuse detected | Session ended, security event, email | Player signs in again |
| Clock skew between services | ≤ 30 s tolerated; NTP required on all hosts | Alert on drift |
| Callback replay or mismatched `state` | Rejected; pre-login cookie cleared | Restart login |
| Provider (Google/Discord) outage | That button fails; other methods unaffected. Portal warns accounts whose only method is that provider and prompts them to add a password or passkey beforehand. | — |
| Account provisioned in Keycloak but our row creation fails | Callback is idempotent on `idp_subject`: next login retries provisioning | — |
| Deletion job partially fails | Each module's purge is idempotent; job resumes; Keycloak user is deleted last | Alert after N retries |
| game-server loses the internal API | Joins fail (no ticket consumption); running rooms continue with queued commits | As PostgreSQL case |
| Session table growth | Expired and revoked rows purged by a scheduled job | — |

## 12. Deferred, and why

| Item | Deferred to | Reason |
|---|---|---|
| Separate deployable services per concern | When load or team size requires | Boundaries are enforced in-process and at the database; extra processes now add cost without benefit |
| Redis-backed session cache and distributed rate limiting | Second platform-api node | Unnecessary on one node |
| mTLS between services | Multi-host deployment | Service tokens + private network suffice at one host |
| "Trust this device" / adaptive MFA | After real abuse data | Risk of weakening MFA prematurely |
| Additional OAuth providers (Twitch, Steam, Apple…) | Commercial justification | Each adds privacy and maintenance surface |
| Breached-password API, CAPTCHA | When approved / when abuse appears | See `SECURITY_ARCHITECTURE.md` §15 |
| Parental consent flows | Legal review ⚖ | Jurisdiction-dependent |
| Guilds, chat, trading | Post-launch design | Each needs its own moderation and threat model |
| Keycloak high availability (clustered) | Public beta readiness review | Single instance with fast restart and backups is acceptable before real demand |
| Bearer-token API for non-browser clients | If a native client is planned | Would require a public client design |

## 13. Cost notes

- **Keycloak** is open source; the cost is its runtime (a JVM needing roughly 1–2 GB RAM even when idle) and operational attention (upgrades several times a year, realm config as code). It is the largest fixed memory cost of the early stack. A managed identity service would trade that for per-user fees; revisit only if operations become a burden (ADR).
- **Database:** Keycloak uses a separate database on the same PostgreSQL instance initially; no second server.
- **Email:** a transactional provider's free or lowest tier covers development and early beta; cost scales with registrations and security notifications. A dedicated sending domain is required from the start for deliverability.
- **Social login:** Google and Discord sign-in have no usage fee; each requires an application registration and review of their branding and data-use terms.
- **Passkeys/WebAuthn:** no vendor cost.
- **Object storage** for exports and audit copies: negligible at early scale.
- **People cost dominates:** support-assisted recovery and moderation are the expensive parts of account management; the self-service portal exists to minimise them.
