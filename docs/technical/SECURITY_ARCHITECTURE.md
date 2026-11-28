# THORNWAKE — Security Architecture

> **Status:** Design v0.1 (Phase 0, awaiting approval). Nothing in this document is implemented yet. Every control below is a requirement on future phases, with the phase in which it becomes mandatory.
> **Related:** `ACCOUNT_ARCHITECTURE.md` (identity and account flows), `DATABASE_DESIGN.md` (schemas, roles, ledgers), `TECHNICAL_ARCHITECTURE.md` (processes and deployment).
> **Rule of precedence:** where this document and another disagree on a security control, the stricter control applies until an ADR resolves it.

---

## 1. Principles

1. **The client is hostile.** The browser, the game client and anything it sends are untrusted. Clients send *intents* (inputs, requests); servers decide outcomes.
2. **We do not build cryptography or authentication protocols.** Passwords, MFA, passkeys, federation and token issuance are delegated to Keycloak. Payments and card data are delegated to a hosted checkout provider.
3. **Least privilege, enforced below the application.** Each platform-api module connects to PostgreSQL with its own role and can read and write only its own schema. A bug in one module cannot rewrite another's data.
4. **Value moves only inside transactions, with an idempotency key, leaving a ledger row.** Items, currency, rewards and entitlements are never mutated without an append-only record of why.
5. **Every privileged action is attributable.** Staff actions and security-relevant account events are written to an append-only, hash-chained audit trail that application roles cannot update or delete.
6. **Collect little, keep it briefly.** Personal data we do not hold cannot leak.
7. **Small and boring first.** One node, one database, one reverse proxy. Controls are chosen so they work at that size and still hold when the system is split.

## 2. Assets

| # | Asset | Why it matters | Owner |
|---|---|---|---|
| A1 | Player credentials, MFA secrets, passkeys | Account takeover | Keycloak (never held by our code) |
| A2 | Web sessions and refresh tokens | Session hijack | platform-api `account` module (BFF) |
| A3 | Personal data (email, IP, device info, linked providers) | Legal and trust | Keycloak + `account` schema |
| A4 | Characters, progression, quest and narrative state | Months of player effort | `character` schema |
| A5 | Items and currency | Economy integrity; duplication ruins the game | `inventory` schema |
| A6 | Purchases, entitlements, subscriptions | Money; refunds; fraud | `commerce` schema |
| A7 | Authoritative game state in a running room | Fair play, loot validity | game-server |
| A8 | Content definitions and live configuration (loot tables, events, feature flags) | A changed loot table is an economy exploit | `content` schema, content pipeline |
| A9 | Audit trail | Evidence; cannot be trusted if mutable | `audit` schema + offsite copy |
| A10 | Secrets (DB passwords, signing keys, provider keys, webhook secrets) | Everything above | Secret manager |
| A11 | Source, CI/CD pipeline, container images | Supply chain | Repository and registry |
| A12 | Backups | A full copy of A3–A6 | Encrypted object storage |

## 3. Actors

| Actor | Capability | Typical goal |
|---|---|---|
| Anonymous internet user | Arbitrary HTTP/WebSocket traffic | Enumeration, stuffing, scraping, DoS |
| Authenticated player | Valid session, a modified client, scripts | Duplication, speed/damage cheats, reward replay, griefing |
| Party member | Shares a room with the victim | Loot theft, forced disconnects, harassment |
| Fraudster | Stolen cards, chargebacks, fake webhooks | Free entitlements, resale |
| Compromised or malicious staff | Admin portal access | Item grants, data theft, covering tracks |
| Supply-chain attacker | A dependency, a CI action, a base image | Code execution in build or production |
| Infrastructure intruder | A foothold on one container or host | Lateral movement to the database and secrets |

## 4. Trust boundaries

```mermaid
flowchart LR
  subgraph Internet [Untrusted]
    B[Browser: game-client / account-portal]
    PP[Payment provider]
    S[Staff browser]
  end
  subgraph Edge [Edge: CDN / WAF / TLS termination]
    RP[Reverse proxy]
  end
  subgraph App [Private network]
    API[platform-api<br/>account · player · character · inventory · commerce · admin]
    GS[game-server<br/>Colyseus rooms]
    KC[Keycloak]
  end
  subgraph Data [Data network]
    PG[(PostgreSQL)]
    RD[(Redis - optional)]
    OBJ[(Encrypted backups / audit export)]
  end
  B -- TB1: HTTPS + cookie --> RP
  B -- TB1: WSS + session ticket --> RP
  PP -- TB2: signed webhook --> RP
  S -- TB3: HTTPS, staff realm, restricted network --> RP
  RP --> API
  RP --> GS
  RP --> KC
  GS -- TB4: service token --> API
  API -- TB5: OIDC back-channel --> KC
  API -- TB6: per-module DB role --> PG
  KC --> PG
  GS -.-> RD
  API -.-> RD
  PG --> OBJ
```

| Boundary | Crossing | Authentication | What is validated on entry |
|---|---|---|---|
| TB1 | Browser → platform-api | BFF session cookie (opaque id) | Cookie, CSRF token, Origin, schema of body/params, authorization per resource |
| TB1 | Browser → game-server | Single-use session ticket, then Colyseus session | Ticket (once), then every message schema, rate and sequence |
| TB2 | Payment provider → platform-api | Provider signature over the raw body | Signature, timestamp tolerance, event id uniqueness, amounts against our own purchase record |
| TB3 | Staff → admin API | Staff-realm session, mandatory MFA | Role and permission per action, reason text, second approver where required |
| TB4 | game-server → platform-api (internal API) | OAuth 2.0 client-credentials JWT, audience `platform-internal` | Token, scope per endpoint, that the account/character belongs to the named run |
| TB5 | platform-api → Keycloak | Confidential client secret / admin service account | TLS, issuer pinning |
| TB6 | Module → PostgreSQL | One DB role per module | Grants (see `DATABASE_DESIGN.md` §2) |

The internal API (`/internal/*`) is never routed by the public reverse proxy.

## 5. Threat model

STRIDE categories: **S**poofing, **T**ampering, **R**epudiation, **I**nformation disclosure, **D**enial of service, **E**levation of privilege.

| ID | Threat | STRIDE | Vector | Primary controls | Residual risk / detection |
|---|---|---|---|---|---|
| T1 | Credential stuffing | S | Breached lists replayed against login | Keycloak brute-force detection; edge rate limits per IP and per ASN; optional MFA and passkeys promoted in the portal; breached-password check at registration and change (k-anonymity range query, flagged for approval); new-device email notification | Slow, distributed stuffing. Alert on login-failure ratio and on many accounts from one IP |
| T2 | Brute force on one account | S | Password guessing; OTP guessing; recovery-code guessing | Keycloak temporary lockout with increasing wait; OTP attempt limits; recovery codes single-use and rate limited; no lockout oracle in responses | Targeted lockout as harassment — mitigated by temporary (not permanent) lockout and passkey login bypassing password lockout counters only after successful WebAuthn |
| T3 | Account enumeration | I | Different responses for known/unknown email at register, login, reset | Uniform responses and timing on all three flows (§6.4) | Federated login reveals nothing we control |
| T4 | Session theft | S, I | XSS, malware, network interception, leaked logs | Tokens never in JavaScript; `__Host-` HttpOnly Secure cookies; strict CSP; HSTS; session ids hashed at rest; refresh-token rotation with reuse detection; idle and absolute timeouts; session list and revoke in the portal | Malware on the device. Detect by impossible-travel and user-agent drift → step-up |
| T5 | Account takeover via recovery | S, E | Email compromise; social engineering of support; provider-link abuse | Reset links single-use, short-lived, issued by Keycloak; step-up re-authentication for email change, MFA change, provider link/unlink, deletion; security emails to the *old* address on change with a 7-day revert link; support cannot set passwords or disable MFA directly (§10.3) | A fully compromised mailbox without MFA remains exposed; mitigated by nudging MFA/passkeys |
| T6 | Fake payment notification | S, T | Forged webhook; replayed webhook; client claims success | Entitlements are granted only from a provider-signed event verified on the backend; unique provider event id; amount/currency/SKU compared with our purchase row; client "success" page is cosmetic (§9) | Provider-side compromise — out of our control; reconciliation job detects drift |
| T7 | Inventory duplication | T | Racing two requests (trade/equip/craft/stash); reconnect during save; replayed reward grant | Single-row ownership per item instance; `SELECT … FOR UPDATE` with fixed lock order; idempotency keys with unique constraint; append-only item ledger; nightly ledger-vs-state reconciliation (§8) | Logic bugs. Detect via reconciliation and per-account acquisition-rate anomaly alerts |
| T8 | Unauthorized reward claim | T, E | Client calls a "complete quest"/"claim" endpoint directly; replays a claim; claims for another character | No client-callable grant endpoints for gameplay rewards; rewards originate in the game-server or in server-side quest evaluation; claims keyed by `(character, source, source_ref)` unique; ownership check on every call | Server-side quest logic errors; covered by narrative state tests |
| T9 | API exploitation | T, I, E | IDOR, mass assignment, over-broad queries, verbose errors | Schema validation with unknown keys rejected; resource ownership checked in the module, never inferred from the request body; identifiers are UUIDv7 but never treated as secret; generic error bodies with a correlation id; pagination caps | — |
| T10 | Cheating: speed, teleport, damage, cooldown, loot | T | Modified client; crafted WebSocket messages; packet replay | Server-authoritative simulation; inputs are intents only; server-side movement, cooldown, resource and hit resolution; input rate caps and monotonic sequence numbers; loot rolled server-side (§7) | Automation (bots) and information cheats (seeing what the client is sent). Mitigate by sending only what a client needs; detect statistically |
| T11 | Griefing in a party | D, T | Leader kicks at loot time; deliberate disconnects; spam | Per-player personal loot (no contested drops); kick disabled during boss encounters and reward windows; reports and server-side mutes | Social abuse — handled by moderation tooling |
| T12 | Admin abuse or compromised staff account | E, R | Granting items, reading player data, editing balances, deleting logs | Separate staff realm with mandatory MFA; RBAC with deny-by-default; no direct edit of balances or inventories — only compensating ledger entries with reason and ticket; dual approval for sensitive actions; immutable hash-chained audit; admin API on a restricted network (§10) | A colluding pair of super administrators. Mitigated by offsite audit export and periodic review |
| T13 | Content injection / XSS | T, E | Display names, chat, report text, admin-entered content, narrative content rendered as HTML | Output encoding by default (React); no `dangerouslySetInnerHTML` with untrusted input; display-name allow-list and normalisation; narrative content is structured data rendered through a fixed markup subset; strict CSP without inline script (§6.9) | Third-party ad or analytics scripts — isolated in sandboxed iframes (§6.9) |
| T14 | SQL injection | T, I | Unparameterised queries, dynamic identifiers | Parameterised queries only (Drizzle); lint rule forbidding raw string SQL concatenation; per-module DB roles limit blast radius | — |
| T15 | CSRF | T | Cross-site form or fetch using the victim's cookie | SameSite cookies, CSRF token header, Origin check, JSON-only content type (§6.7) | — |
| T16 | Supply chain | T, E | Malicious or typosquatted package; compromised GitHub Action; poisoned base image | Lockfile with frozen installs; dependency and secret scanning in CI; Actions pinned to commit SHA; minimal pinned base images; install scripts disabled by default; SBOM per release (§12) | Zero-day in a trusted dependency; limited by least privilege at runtime |
| T17 | Denial of service | D | HTTP floods; WebSocket connection floods; expensive queries; room-creation spam | CDN/WAF in front; per-IP and per-account limits; connection caps per account; room creation requires a ticket; statement and request timeouts; bounded queues | Large volumetric attacks rely on the CDN provider |
| T18 | Secret leakage | I | Secrets in the repository, logs, images or error pages | Secret manager; secret scanning pre-commit and in CI; log redaction; no secrets in client bundles; rotation runbook (§6.14) | — |
| T19 | Repudiation of purchases or staff actions | R | "I never bought/granted that" | Purchase history from provider events; audit events with actor, IP, reason, before/after digest | — |
| T20 | Backup theft | I | Stolen bucket credentials or media | Client-side encrypted backups; separate key custody; bucket not publicly listable; restore tests (§6.13) | — |
| T21 | Service impersonation | S, E | Attacker on the private network calls internal endpoints | Service JWTs with audience and scope; internal routes not exposed at the edge; network policy between containers | Host compromise |
| T22 | Privacy leakage between players | I | Profile endpoints returning email, IP, online status, purchase data | Explicit public-profile projection (allow-list) defined in `ACCOUNT_ARCHITECTURE.md` §7; serialisers never spread database rows | — |

## 6. Controls for the Part X security requirements

Each subsection states the control, where it lives, and the phase in which it becomes mandatory (phases as in `DEVELOPMENT_ROADMAP.md`).

### 6.1 TLS for all external traffic *(Phase 2)*
- TLS 1.2 minimum, TLS 1.3 preferred, terminated at the edge (CDN) and again at the origin reverse proxy; the origin accepts traffic only from the edge.
- HSTS: `max-age=31536000; includeSubDomains`, with `preload` added only after every subdomain is confirmed HTTPS-only.
- WebSockets are `wss://` only. Plain HTTP exists solely to redirect.
- Inside the private network: TLS to PostgreSQL (`sslmode=verify-full`) and to Keycloak in staging and production. Development may use plaintext on the Compose network.
- Certificates are issued and renewed automatically (ACME). Expiry is monitored.

### 6.2 Secure credential storage *(Phase 2)*
- **Our code never receives, stores, logs or compares a password.** Registration, login, reset and password change happen on Keycloak-hosted pages.
- Keycloak password hashing uses its supported adaptive algorithm (Argon2id where the deployed Keycloak version provides it, otherwise PBKDF2-HMAC-SHA512 with the vendor's current recommended iteration count). The choice is recorded in an ADR and re-evaluated on each Keycloak upgrade.
- Password policy: minimum 12 characters, no composition rules, not equal to email or username, deny-list of common passwords; breached-password checking is desirable and subject to approval of the lookup mechanism.
- TOTP secrets, WebAuthn credentials and recovery codes are stored only by Keycloak. Recovery codes are stored hashed.
- The Keycloak database is separate from the game database, with its own role and credentials.

### 6.3 Rate limiting and login abuse protection *(Phase 2; game-server limits Phase 3)*
Three layers: edge (CDN/WAF rules), reverse proxy (connection limits), application (Fastify rate limiter keyed as below). The application store is in-memory on a single node and moves to Redis when a second node is added.

| Surface | Key | Initial limit | Response |
|---|---|---|---|
| Keycloak login | account (Keycloak brute-force detection) | 5 failures → temporary lockout, wait doubling to a 15-minute maximum, counter reset after 12 h | Generic "invalid credentials" |
| Keycloak login, registration, reset | IP | 20 / 5 min | 429 at the edge |
| BFF `/auth/*` | IP | 30 / min | 429 |
| Authenticated REST (reads) | session | 120 / min | 429 with `Retry-After` |
| Authenticated REST (writes) | session | 30 / min | 429 |
| Session-ticket issue | account | 10 / min | 429 |
| Data export request | account | 1 / 24 h | 429 |
| Reports, friend requests | account | 10 / h | 429 |
| WebSocket connections | account / IP | 2 concurrent per account; 10 per IP | Close 4429 |
| Game input messages | connection | Token bucket sized to tick rate × 2 | Drop, then disconnect on sustained abuse |
| Payment webhook | provider IP range + signature | No hard limit; unsigned requests rejected before body parsing beyond a size cap | 400 |

Limits are configuration, tuned from real traffic. Abuse signals (many accounts per IP, failure ratios, disposable email domains at registration) feed alerts; CAPTCHA or proof-of-work challenges at registration and after repeated failures are an optional edge feature enabled only if abuse appears.

### 6.4 Account enumeration prevention *(Phase 2)*
- **Login:** one message for unknown user, wrong password and locked account.
- **Registration:** always "check your email". If the address already exists, the email sent says "you already have an account — sign in or reset your password". (Keycloak's duplicate-email behaviour must be configured or themed to achieve this; verified by an automated test.)
- **Password reset:** always "if an account exists, we have sent a link".
- **Display-name availability** is intentionally public; display names are not login identifiers and are unrelated to email.
- Response timing for these flows must not differ measurably; test asserts on the absence of a distinguishing status code, body or redirect.
- Friend lookup is by display name plus discriminator or by invite code — never by email.

### 6.5 Session revocation *(Phase 2)*
- Web sessions are server-side rows (`account.web_sessions`). Revoking a row invalidates the cookie immediately because every request loads the session.
- "Sign out everywhere", password change, MFA reset, suspension and deletion revoke all rows for the account **and** call Keycloak to end its SSO sessions and invalidate refresh tokens (`not-before` push / session logout).
- Keycloak back-channel logout is enabled so that a logout initiated at Keycloak removes our session rows.
- The game-server is told to drop live connections for a revoked or suspended account through an internal event (direct call on a single node; Redis pub/sub once there are several).
- Access tokens are short-lived (5 minutes), so any holder of a raw token loses access within that window.

### 6.6 Token rotation *(Phase 2)*
- Refresh tokens are held only by the BFF, encrypted at rest (AES-256-GCM, key from the secret manager, key id stored with the ciphertext for rotation).
- Keycloak is configured with refresh-token rotation and `Revoke Refresh Token` enabled, reuse count 0. A reused refresh token ends the whole session; the BFF records a `session.refresh_reuse_detected` security event and notifies the user.
- Refresh is serialised per session row (row lock) so concurrent tabs cannot trigger false reuse.
- Session cookie ids are rotated on login, on privilege change (step-up) and at least every 24 hours of activity.
- Signing keys in Keycloak rotate on a schedule; verifiers cache the JWKS and refetch on unknown `kid` (rate limited).

### 6.7 CSRF protection *(Phase 2)*
Cookie-authenticated endpoints are protected by all of:
1. `SameSite=Lax` session cookie (the OAuth callback requires Lax rather than Strict).
2. A per-session CSRF token returned by `GET /auth/session` and required in an `X-TW-CSRF` header on every non-GET request; compared in constant time against the value bound to the session row.
3. `Origin` (or `Referer` when Origin is absent) must match the app's own origin for non-GET requests.
4. State-changing endpoints accept only `application/json`; no state changes on GET.

The OAuth `state` and PKCE verifier are bound to a pre-login cookie to prevent login CSRF. Webhook and internal endpoints do not use cookies and are exempt.

### 6.8 CORS restrictions *(Phase 2)*
- Each web app calls its API on **its own origin** (`/api` reverse-proxied to platform-api). The default CORS policy is therefore "no cross-origin access".
- If a cross-origin call becomes necessary, the allow-list is an explicit set of exact origins from configuration; never `*`, never reflected Origin, and `Access-Control-Allow-Credentials` only for that list.
- The game-server validates the `Origin` header on the WebSocket upgrade against the same allow-list.

### 6.9 Input validation, XSS protection and security headers *(Phase 2)*
- Every HTTP route declares a Zod schema for params, query and body; unknown keys are rejected; sizes are capped (default body limit 64 KiB; webhook 1 MiB).
- Every game message type has a schema in `packages/shared-types`; invalid messages are dropped and counted.
- Display names: Unicode NFKC normalised, restricted script set, length 3–20, no control or bidirectional override characters, confusable check against staff and system names, profanity filter, uniqueness on the normalised form.
- Free text (reports, support notes) is stored as plain text and always rendered as text.
- Narrative content is structured data with a fixed inline markup subset parsed by our renderer; it is never injected as HTML.

Headers on all HTML responses:

| Header | Value (baseline) |
|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' wss://<game-hosts>; frame-src <checkout-and-ad-hosts-if-enabled>; frame-ancestors 'none'; base-uri 'none'; form-action 'self' https://<idp-host>; object-src 'none'; upgrade-insecure-requests` |
| `Strict-Transport-Security` | as §6.1 |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | deny camera, microphone, geolocation, payment, usb by default |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cross-Origin-Resource-Policy` | `same-origin` (assets on the CDN: `cross-origin` for the game origin only) |
| `Cache-Control` | `no-store` on authenticated API responses |

`'unsafe-inline'` and `'unsafe-eval'` are not permitted in `script-src`. If Phaser or a build plugin requires a relaxation (for example `wasm-unsafe-eval` or `worker-src blob:`), it is added narrowly, per app, with an ADR. Third-party advertising or analytics code, if ever approved, runs in a sandboxed cross-origin iframe and never in the game or portal origin. CSP violation reports go to a first-party endpoint.

### 6.10 SQL injection prevention *(Phase 2)*
- All queries go through Drizzle with bound parameters. `sql.raw` and string-built SQL are forbidden by lint rule, with reviewed exceptions for migrations.
- Sort and filter fields are mapped from an allow-list to column references; they are never interpolated.
- Application roles have no DDL rights and cannot read other modules' schemas (`DATABASE_DESIGN.md` §2), so a successful injection is contained to one schema.
- `statement_timeout` and `idle_in_transaction_session_timeout` are set per role.

### 6.11 Audit logging *(Phase 2 for security events; Phase 8 for admin audit)*
Two append-only streams, both in the `audit` schema:

- **Security events** — login success/failure (from Keycloak events), session created/revoked, refresh reuse, MFA and passkey changes, provider linked/unlinked, email change, export and deletion requests, ticket issuance anomalies, rate-limit trips above a threshold, webhook signature failures.
- **Admin audit events** — every staff read of personal data and every staff write, with actor, role, target, action, reason, ticket reference, request id, IP, and digests of before/after state.

Properties: INSERT-only grants; a trigger rejects UPDATE and DELETE even for the table owner; each row carries `prev_hash` and `row_hash` (SHA-256 over the canonical row and the previous hash) forming a chain per stream; the chain head is exported hourly to object storage with object-lock (write-once) retention. Verification is a scheduled job and an admin-portal function.

Application logs are structured JSON with a request id. They must never contain passwords, tokens, cookies, session ids, ticket values, full email addresses (hash or mask), payment details or webhook secrets; a redaction layer in the logger enforces this by key name and pattern, and a CI test feeds known-sensitive values through the logger.

### 6.12 Secret management *(Phase 1 hygiene; Phase 2 full)*
- No secret in the repository, in images, in client bundles or in `VITE_*` variables. `.env.example` contains names only.
- Development: local `.env` (git-ignored) with throwaway values generated by a setup script.
- Staging and production: the platform's secret store, injected as environment variables or mounted files at runtime; separate values per environment; staging never holds production secrets or production data.
- Each secret has an owner, a rotation interval and a runbook. Database passwords per role, the BFF encryption key, the ticket-HMAC pepper, Keycloak client secrets, the webhook signing secret and provider API keys are rotatable without downtime (dual-key acceptance window where applicable).
- Secret scanning runs as a pre-commit hook and in CI; a detected secret is treated as compromised and rotated.

### 6.13 Backup encryption *(Phase 2)*
- Continuous WAL archiving plus periodic base backups (details in `DATABASE_DESIGN.md` §12).
- Backups are encrypted client-side before upload with a key that is **not** stored with the database credentials; the storage bucket also has provider-side encryption, versioning and object lock.
- Restore is tested on a schedule into an isolated environment; a restore that has not been tested is not considered a backup.
- Backups follow the same retention and deletion rules as live data (§11.4): expiry of the backup window is what completes deletion of erased accounts.

### 6.14 Dependency scanning and automated vulnerability testing *(Phase 1 CI; expanded each phase)*
Covered in §12.

## 7. Game-server integrity (anti-cheat by construction)

The game-server runs the authoritative simulation in `packages/combat-engine`. The same deterministic code runs on the client for prediction only.

| Concern | Rule |
|---|---|
| Joining | A connection is accepted only with a valid single-use session ticket consumed through the platform internal API (`ACCOUNT_ARCHITECTURE.md` §5.6). The ticket names the account, the character and the intended room or matchmaking request. |
| Character data | Loaded by the game-server from platform-api at join. Nothing about stats, level, gear or skills is accepted from the client. |
| Inputs | Messages carry intent only: move vector, aim, ability id, dodge, interact target. Each has a schema, a per-connection monotonic sequence number and a client tick stamp. Out-of-order, duplicate or far-future inputs are discarded. |
| Movement | Position is integrated on the server from validated intents with server-side speed, collision and dodge rules. The client is never allowed to assert a position. Reconciliation corrects the client. |
| Abilities | Cooldowns, resource costs, cast ranges, line of sight and animation locks are checked on the server against the server clock. |
| Damage, status, death | Computed only on the server. There is no "I hit X for Y" message. |
| Randomness | Server-held seed per room; never sent. Dungeon layout seed may be shared; loot and crit streams are not. |
| Loot | Rolled on the server, per player (personal loot). A drop exists only as a server-side pending reward bound to `(run, character, drop_seq)`; pickup is an intent validated for proximity and ownership. |
| Rewards | Committed by the game-server to platform-api over the internal API with an idempotency key (`run_id:character_id:reward_seq`). Platform-api checks the character is a participant of that run and that the run is open. |
| Information exposure | Clients receive only state needed to render (interest management by room/area). Hidden room contents, enemy loot tables and un-triggered encounter data are not sent. |
| Rate | Token-bucket per connection; sustained overflow disconnects and logs a security event. |
| Time manipulation | Server clock is authoritative; client timestamps are used only for lag compensation within a bounded window. |
| Reconnection | Within the reconnection window the Colyseus reconnection token restores the seat; afterwards a new ticket is required. Rewards already committed are not re-granted (idempotency). |
| Room crash | Runs are checkpointed at defined points (room cleared, boss defeated). Uncommitted pending rewards are lost rather than guessed. |

Detection, not prevention, handles what server authority cannot: bots and assistive tools. Server-side telemetry (inputs per second distributions, reaction-time floors, clear-time outliers, acquisition-rate outliers) feeds a review queue. No client-side anti-cheat agent is planned. Sanctions are applied by staff through audited actions, never automatically for a first statistical flag.

## 8. Economy integrity

1. **One owner per item instance.** An item instance row has exactly one `character_id` and one location; a move is an UPDATE of that row inside a transaction, never a delete-and-insert pair across requests.
2. **Balances are derived, cached and guarded.** The currency ledger is the truth; the balance table is a cache updated in the same transaction, with `CHECK (balance >= 0)`.
3. **Idempotency.** Every value-changing operation takes an idempotency key and writes it under a unique constraint. A retry returns the original result. Keys are derived from the server-side cause, not supplied by the client, wherever a cause exists.
4. **Lock order.** Transactions lock in a fixed order — account, character, wallet, item instances by id — to avoid deadlocks; serialization failures are retried a bounded number of times.
5. **Ledgers are append-only.** Corrections are compensating entries, not edits. Application roles have no UPDATE or DELETE on ledger tables.
6. **Definitions are not instances.** A balance change to a definition never rewrites what a player already owns unless a migration says so explicitly.
7. **Reconciliation.** A scheduled job recomputes balances from the ledger and item existence from the item ledger; any mismatch raises an alert and freezes the affected account's economy operations pending review.
8. **Anomaly alerts.** Per-account and global rates for currency creation, legendary drops and crafting outputs are compared with expected ranges from loot configuration.
9. **No player-to-player trading at launch.** If trading is added it requires its own threat model and ADR (escrowed two-phase commit, trade ledger, cooling-off for newly purchased entitlements).
10. **Staff grants** are compensating ledger entries tagged with the audit event id that authorised them.

Example transaction patterns are specified in `DATABASE_DESIGN.md` §8.

## 9. Payments and entitlements *(Phase 7 — design only; no provider is integrated before owner approval and legal review)*

- **No card data touches our systems.** Checkout is hosted by the provider; we store provider customer, payment and subscription identifiers, amounts, currency and status.
- **Purchase creation.** The server creates a `commerce.purchases` row (status `pending`) with our own price lookup by SKU, then creates the hosted checkout session carrying our purchase id as the reference. Prices are never taken from the client.
- **Webhook verification.**
  1. Read the raw request body before any parsing.
  2. Verify the provider signature with the webhook secret (constant-time compare) and reject if the signed timestamp is outside a 5-minute tolerance.
  3. Insert the event into `commerce.payment_events` keyed by `(provider, provider_event_id)`; a conflict means "already received" → respond 200 and stop.
  4. In one transaction: load the referenced purchase `FOR UPDATE`; check amount, currency and SKU against it; advance the purchase state machine; grant entitlements with a unique `(purchase_id, sku)` key; write the entitlement ledger.
  5. For high-value or unusual events, re-fetch the object from the provider API before granting.
  6. Respond 2xx only after commit; otherwise let the provider retry.
- **The client success page grants nothing.** It polls our purchase status.
- **Refunds, disputes and chargebacks** arrive as signed events and revoke the corresponding entitlements through the same idempotent path; repeated chargebacks flag the account.
- **Subscriptions** are driven entirely by provider events (`active`, `past_due`, `canceled`); entitlement validity is `current_period_end` plus a short grace period.
- **Reconciliation.** A daily job compares provider records with `commerce.purchases` and raises differences in the admin portal.
- **Test mode.** Staging uses the provider's sandbox keys only. Production keys exist only in the production secret store.
- Cosmetic-only rule: commerce can grant cosmetic entitlements and supporter status. It has no code path to grant combat items or power.

## 10. Administration security *(Phase 8)*

### 10.1 Access
- Staff authenticate in a **separate Keycloak realm** (`thornwake-staff`) with mandatory MFA (WebAuthn preferred), short sessions (8 h absolute, 30 min idle) and no social login, no self-registration.
- The admin portal and admin API are served on a separate hostname, reachable only through a restricted network path (VPN or identity-aware proxy with IP allow-list). They are not linked from player-facing sites.
- A player account never carries staff privileges. Roles in a token from the player realm are ignored by the admin API.

### 10.2 Roles and permissions

Permissions are fine-grained strings; roles are bundles. Deny by default.

| Permission area | Super Admin | Security Admin | Game Ops | Narrative Editor | Content Manager | Support | Analytics Viewer |
|---|---|---|---|---|---|---|---|
| Player lookup (masked PII) | ✔ | ✔ | ✔ | – | – | ✔ | – |
| Reveal full email / IP history | ✔² | ✔ | – | – | – | ✔¹ | – |
| Suspend / unsuspend account | ✔ | ✔ | ✔ | – | – | ✔¹ (temporary only) | – |
| Force sign-out / require password reset | ✔ | ✔ | – | – | – | ✔ | – |
| Inspect characters, quest state, inventory | ✔ | – | ✔ | ✔ (quest state only) | – | ✔ | – |
| Compensating item / currency grant | ✔² | – | ✔² | – | – | ✔² (capped value) | – |
| Quest-state repair | ✔² | – | ✔² | – | – | – | – |
| Edit narrative content drafts | – | – | – | ✔ | ✔ | – | – |
| Publish content version / activate event / change loot config | ✔² | – | ✔² | – | ✔² | – | – |
| Feature flags | ✔ | – | ✔ | – | – | – | – |
| Purchase history, reconciliation | ✔ | ✔ | – | – | – | ✔ (own tickets) | – |
| Refund initiation (via provider) | ✔² | – | – | – | – | ✔² | – |
| Security logs, audit trail read | ✔ | ✔ | – | – | – | – | – |
| Staff role management | ✔² | ✔² | – | – | – | – | – |
| Aggregated analytics | ✔ | ✔ | ✔ | ✔ | ✔ | – | ✔ |

¹ requires a ticket reference and a reason; each reveal is an audit event. ² requires a second approver holding the same permission (four-eyes); the action is created `pending` and executed on approval.

### 10.3 Constraints on what the portal can do
- No raw SQL, no generic "edit row" tool, no impersonation of players.
- Staff cannot set a player's password, read credentials, or remove MFA directly. Account recovery support triggers Keycloak required actions (reset password, reconfigure OTP) after a documented identity-verification procedure, with dual approval for MFA removal and a notification to the account's email.
- Balance and inventory changes are compensating ledger entries with caps per role per day.
- Bulk actions have hard row limits and a dry-run preview.
- Every screen that displays personal data records a read event.
- Break-glass access (direct database access in an emergency) uses a separate, normally disabled credential; enabling it alerts all super administrators and requires a post-incident review.

## 11. Privacy and data protection

> This section sets engineering defaults. Legal obligations (GDPR, UK GDPR, CCPA/CPRA, COPPA, ePrivacy, consumer and tax law for digital goods) **must be confirmed by legal review before public beta**; items needing a decision are marked ⚖.

### 11.1 Data minimisation
| We collect | Purpose | Not collected |
|---|---|---|
| Email, credential material (in Keycloak) | Authentication, recovery, security notices | Real name, postal address, phone, date of birth (unless ⚖ requires an age check) |
| Display name | Play and social features | — |
| IP address and user agent on auth and session events | Abuse prevention, security notifications | Precise location; device fingerprinting beyond user agent |
| Gameplay state | The game | — |
| Provider payment references, country (for tax) | Purchases, refunds, tax ⚖ | Card numbers, CVV, bank details |
| Privacy-conscious analytics events keyed to a pseudonymous id | Balance and retention analysis | Advertising identifiers; cross-site tracking |

IP addresses in security events are truncated or deleted after 90 days. Analytics uses a per-account pseudonymous id that is unlinked on deletion.

### 11.2 Player rights
- **Access / portability:** self-service export from the account portal produces a machine-readable archive (JSON) of account, profile, characters, inventory, quest state, purchases, sessions and security events. Generated asynchronously, available for 7 days through an authenticated, single-use download link, requires recent re-authentication.
- **Rectification:** email and display name are editable in the portal.
- **Erasure:** self-service deletion request with re-authentication, a 14-day cancellable grace period, then execution: Keycloak user deleted, profile/characters/inventory/social data deleted, account row reduced to a tombstone, financial records retained in pseudonymised form for the legally required period ⚖, audit rows retained with the account id only.
- **Objection / consent:** analytics and any advertising are consent-gated where required ⚖; consent state is stored and honoured server-side.
- **Privacy settings:** profile visibility, online status, friend requests, appearance on leaderboards.

### 11.3 Minors ⚖
- Default design: a self-declared age gate at registration with a minimum age to be set by legal review (13, or higher where local law requires). Accounts below the threshold are not created; no data from a failed gate is stored beyond a short-lived cookie preventing immediate retry.
- No behavioural advertising to any account; rewarded advertising is disabled for accounts flagged under the regional age of digital consent.
- Spending controls (monthly cap setting) are available to all accounts.
- If legal review requires verifiable parental consent in any market, that market is excluded until a compliant flow exists.

### 11.4 Retention

| Data | Retention | Then |
|---|---|---|
| Unverified registrations | 7 days | Deleted |
| Web sessions (ended) | 30 days | Deleted |
| Security events | 13 months; IP removed at 90 days | Deleted |
| Admin audit events | 6 years ⚖ | Archived |
| Gameplay data | Life of account | Deleted on erasure |
| Inactive accounts | Notice at 23 months of inactivity, deletion at 24 ⚖ | As erasure |
| Purchases and invoices | As required by tax law ⚖ (assume 7–10 years) | Pseudonymised then deleted |
| Player reports | 24 months after resolution | Deleted |
| Backups | 35 days | Expire |
| Application logs | 30 days | Deleted |

### 11.5 Processors and transfers ⚖
Each third party (hosting, CDN, email delivery, payment provider, error monitoring, analytics) requires a data-processing agreement and an entry in a processor register before use. Error monitoring must scrub PII before sending. Data residency and transfer mechanisms are a legal decision recorded in an ADR.

## 12. Security testing and supply chain

### 12.1 Pipeline gates

| Stage | Check | Blocks merge / release |
|---|---|---|
| Pre-commit | Secret scan, lint, format | Local |
| Pull request | Type check; unit and integration tests; lint rules for raw SQL, `dangerouslySetInnerHTML`, `eval`; dependency audit (`pnpm audit` plus an SCA service); secret scan; static analysis (CodeQL or Semgrep); licence check | High/critical findings block |
| Build | `pnpm install --frozen-lockfile`; lifecycle scripts disabled except an allow-list; container image scan; SBOM generated and stored; image signed | Critical image CVEs with a fix block |
| Staging deploy | Automated DAST baseline (OWASP ZAP) against staging; security-header and cookie-flag assertions; authz test suite; webhook forgery tests | Failures block promotion |
| Scheduled | Weekly full dependency and image re-scan; monthly restore test; quarterly access review; audit-chain verification daily | Alert |
| Before public beta | Independent penetration test of web, API, game protocol and admin; load test including abuse scenarios | Release gate |

GitHub Actions are pinned by commit SHA; workflow tokens are least-privilege; production deploys require a protected environment with manual approval; branch protection requires review and passing checks.

### 12.2 Automated security test suites (must exist before the owning phase is "done")

| Suite | Asserts |
|---|---|
| Authentication | PKCE required; `state`/nonce enforced; tampered, expired, wrong-issuer and wrong-audience tokens rejected; `alg=none` and HS/RS confusion rejected |
| Enumeration | Register/login/reset responses indistinguishable for existing vs non-existing email |
| Session | Cookie flags present; revoked session rejected on next request; refresh reuse kills the session; logout clears server state; back-channel logout honoured |
| CSRF / CORS | Missing token, wrong Origin, wrong content type rejected; no permissive CORS headers |
| Authorization (IDOR) | For every resource route: another account's id returns 404; staff-only routes reject player tokens; module DB roles cannot read foreign schemas |
| Rate limits | Limits trip and recover |
| Session ticket | Single use; expiry; wrong audience; wrong character owner; replay rejected under concurrency |
| Game protocol | Malformed, oversized, out-of-sequence and flood inputs handled; position/damage assertion messages do not exist or are ignored; cooldown and range enforced server-side |
| Economy | Concurrent equip/craft/spend/claim produce exactly one effect (property-based and concurrency tests); ledger reconciles to state after randomised operation sequences |
| Payments | Unsigned, wrongly signed, stale and replayed webhooks grant nothing; amount mismatch grants nothing; refund revokes |
| Admin | Each permission enforced; four-eyes cannot be self-approved; audit rows written for every action; audit table rejects UPDATE/DELETE; hash chain verifies |
| Privacy | Public profile contains only allow-listed fields; export contains the account's data and no one else's; deletion leaves no PII outside the documented tombstone |
| Logging | Known secrets and tokens never appear in log output |

### 12.3 Vulnerability handling
- A `security.txt` and a private disclosure address before public beta; acknowledgement target 3 working days.
- Severity triage (critical: fix or mitigate within 24 h; high: 7 days; medium: 30 days; low: backlog).
- Dependencies: automated update PRs weekly; critical advisories out of band.

## 13. Monitoring, detection and incident response

**Signals alerted on:** login-failure ratio; lockout spikes; refresh-reuse events; webhook signature failures; ticket consume failures; 401/403/429 rates; admin actions outside working pattern; four-eyes rejections; ledger reconciliation mismatches; drop-rate and currency-creation anomalies; audit-chain verification failure; CSP report spikes; certificate expiry; backup or WAL-archive failure.

**Incident process:**
1. **Detect and declare** — anyone can declare; severity assigned (S1 player data or money at risk; S2 integrity or availability degraded; S3 contained).
2. **Contain** — runbooks exist for: revoke all sessions; rotate each secret class; disable a feature by flag; freeze economy operations for an account or globally; put the game in maintenance mode; disable payments; disable the admin portal.
3. **Eradicate and recover** — patch, rotate, restore from PITR if integrity is in doubt, reconcile ledgers.
4. **Notify** — player notification and regulator notification deadlines (for example 72 h under GDPR) are a legal decision ⚖; templates are prepared in advance.
5. **Review** — blameless post-incident review within 7 days; actions tracked; this document and the threat model updated.

Evidence (audit export, logs, database snapshots) is preserved before remediation that would destroy it.

## 14. Per-phase security checklist

A phase is not complete until its checklist passes. Checklists are cumulative.

**Phase 1 — Gameplay prototype (no accounts, no network)**
- [ ] Repository hygiene: `.gitignore`, `.env.example`, secret-scan hook, lockfile committed.
- [ ] CI: lint, type check, tests, dependency audit, secret scan.
- [ ] `combat-engine` is deterministic and takes only inputs — no API by which a caller can set outcomes (prepares server authority).
- [ ] No placeholder login UI that implies accounts exist.

**Phase 2 — Account and backend**
- [ ] Keycloak realm exported as code; PKCE enforced; brute-force detection on; email verification required.
- [ ] BFF: cookie flags, CSRF, Origin checks, session rotation, refresh rotation with reuse detection.
- [ ] Enumeration, session, CSRF/CORS, authorization and logging suites pass.
- [ ] Per-module DB roles and grants verified by test; migrations run as a separate role.
- [ ] Security headers and CSP asserted in CI; TLS and HSTS in staging.
- [ ] Rate limits configured; security events recorded; audit schema append-only with hash chain.
- [ ] Encrypted backups with a successful restore test; secrets in a secret store.
- [ ] Data export and deletion request flows exist and are tested.

**Phase 3 — Multiplayer**
- [ ] Session ticket suite passes; WebSocket Origin check; connection caps.
- [ ] Game protocol suite passes; no client-authoritative message exists.
- [ ] game-server → platform-api uses service tokens with scopes; internal routes not publicly routable (verified from outside).
- [ ] Reward commit is idempotent across reconnects and room crashes.
- [ ] Two-browser integration test includes a hostile-client scenario.

**Phase 4 — RPG systems**
- [ ] Economy suite passes (concurrency and property tests) for loot, equip, craft, enchant, spend.
- [ ] Ledger reconciliation job running; anomaly alerts defined.
- [ ] Loot tables and RNG never exposed to clients.

**Phase 5 — Narrative**
- [ ] Quest completion and rewards evaluated server-side; quest reward claims idempotent.
- [ ] Narrative content rendered through the safe renderer; content validation in CI.
- [ ] Reconnect cannot reset or duplicate quest state (tested).

**Phase 6 — Content expansion / seasons**
- [ ] Content versions signed off and checksummed; activation is an audited action; rollback tested.
- [ ] Seasonal reward claims idempotent; leaderboards computed from server-recorded runs only.

**Phase 7 — Commercial**
- [ ] Legal review complete; provider sandbox only until approved.
- [ ] Payments suite passes; reconciliation job running; refund and chargeback paths tested.
- [ ] No commerce code path grants combat power; verified by test on entitlement kinds.
- [ ] Advertising, if enabled, isolated in sandboxed frames; consent honoured; disabled in multiplayer and combat.

**Phase 8 — Administration**
- [ ] Staff realm with mandatory MFA; admin network restriction verified.
- [ ] Admin suite passes: RBAC matrix, four-eyes, read auditing, immutable audit, chain export.
- [ ] No generic data-edit tooling; caps enforced; break-glass procedure rehearsed.

**Phase 9 — Public beta**
- [ ] Independent penetration test completed; critical and high findings closed.
- [ ] Load and abuse testing completed; rate limits tuned.
- [ ] Incident runbooks rehearsed; disclosure address published; processor register and privacy documents approved ⚖.
- [ ] Restore from backup rehearsed end to end within the recovery targets.

## 15. Open decisions (need ADRs)

| # | Decision | Default assumed here |
|---|---|---|
| S-1 | Breached-password lookup mechanism | Deferred; deny-list only at first |
| S-2 | CAPTCHA / challenge provider | None until abuse is observed |
| S-3 | Secret store product | The hosting platform's native store |
| S-4 | SAST/SCA tooling choice | CodeQL + `pnpm audit` + a hosted SCA scanner |
| S-5 | Minimum age and regional consent handling ⚖ | Self-declared gate, threshold from legal |
| S-6 | Data residency ⚖ | Single region to start |
| S-7 | Error-monitoring vendor and scrubbing rules | Self-configured scrubbing, vendor TBD |
| S-8 | Player-to-player trading | Not at launch |
