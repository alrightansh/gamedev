# THORNWAKE — Database Design

> **Status:** Design v0.1 (Phase 0, awaiting approval). No schema exists yet. DDL below is the design target for the first migrations (Phase 2 onward); column lists are normative, exact syntax may be adjusted when written as Drizzle schema.
> **Engine:** PostgreSQL 16. **Migrations:** Drizzle (drizzle-kit, SQL files). **Keys:** UUIDv7.
> **Related:** `ACCOUNT_ARCHITECTURE.md` (who owns what), `SECURITY_ARCHITECTURE.md` (§8 economy integrity, §6.11 audit).

---

## 1. Layout

One PostgreSQL instance, two databases:

| Database | Purpose |
|---|---|
| `keycloak` | Owned entirely by Keycloak. We never read or write it. |
| `thornwake` | Everything below, divided into schemas. |

Schemas in `thornwake`:

| Schema | Owner module | Contents | Phase |
|---|---|---|---|
| `account` | account | Accounts, identity links (mirror), web sessions, devices, sanctions, privacy, export/deletion requests | 2 |
| `player` | player | Profiles, friends, blocks, reports, achievements unlocked, season progress, session tickets, parties, dungeon runs | 2–3 |
| `character` | character | Characters, stats, progression, skills, quest states, narrative decisions/flags, faction reputation, boss encounters, lore discoveries | 2–5 |
| `inventory` | inventory | Item instances, affixes, equipment, wallets, currency ledger, item ledger, idempotency keys | 4 |
| `commerce` | commerce | Catalogue, purchases, payment events, entitlements, subscriptions | 7 |
| `admin` | admin | Staff mirror, approvals, support cases | 8 |
| `content` | content pipeline | Versioned static definitions (items, affixes, quests, factions, bosses, achievements, seasons…) | 4–5 |
| `audit` | shared, append-only | Security events, admin audit events | 2 / 8 |

## 2. Roles and grants

| Role | Login | Privileges |
|---|---|---|
| `tw_owner` | No | Owns all schemas and objects |
| `tw_migrator` | Yes (CI/deploy only) | Member of `tw_owner`; runs migrations; never used by the application |
| `tw_account` | Yes | `SELECT, INSERT, UPDATE, DELETE` on `account.*` |
| `tw_player` | Yes | Same on `player.*` |
| `tw_character` | Yes | Same on `character.*` |
| `tw_inventory` | Yes | Same on `inventory.*`, **except** `INSERT, SELECT` only on the two ledgers |
| `tw_commerce` | Yes | Same on `commerce.*`, **except** `INSERT, SELECT` only on `payment_events` and `entitlement_ledger` |
| `tw_admin` | Yes | Full on `admin.*`; `SELECT` on `audit.*`; nothing else (reads go through module interfaces) |
| `tw_content_publisher` | Yes (content pipeline) | `INSERT` on `content.*`, `UPDATE` only on `content.content_versions(status, activated_at, …)` |
| `tw_analytics_ro` | Yes | `SELECT` on dedicated analytics views only (no PII columns) |
| `tw_backup` | Yes | Replication / backup |

Common grants:
- Every module role: `USAGE` on its own schema and on `content` with `SELECT` on `content.*`; `INSERT` (only) on `audit.security_events`. `tw_admin` additionally has `INSERT` on `audit.admin_audit_events`.
- `REVOKE ALL ON SCHEMA public FROM PUBLIC`; nothing lives in `public`.
- Per-role settings: `statement_timeout = '5s'`, `idle_in_transaction_session_timeout = '10s'`, `lock_timeout = '2s'` (migrator and jobs have their own values).
- Each module uses its own connection pool with its own credentials. A CI test connects as each role and asserts that reading a foreign schema fails.

### 2.1 Cross-schema references

Modules do not join across schemas. Foreign keys across schemas are allowed only to three kinds of **anchor**, because integrity there is worth more than theoretical separability (the `REFERENCES` privilege is granted for exactly these):

1. `account.accounts(id)` — from any schema. Account rows are never physically deleted (tombstoned), so the FK never blocks.
2. `character.characters(id)` — from `inventory` and `player`.
3. `content.*` registry tables (stable text ids that are never reused or renamed).

If a module is later extracted to its own database, these constraints are dropped and replaced by application checks; nothing else changes.

## 3. Conventions

| Topic | Rule |
|---|---|
| Naming | `snake_case`; tables plural; PK `id`; FKs `<entity>_id`; booleans `is_*`; timestamps `*_at` |
| Primary keys | `uuid` holding a **UUIDv7**, generated in the application (PostgreSQL 16 has no native generator; a SQL function `tw_uuid_v7()` is provided as the column default for manual inserts). Time-ordered, index-friendly. Content tables use stable `text` ids (`item.*`, `mq.a1.01`…). |
| Timestamps | `timestamptz`, UTC. `created_at` on every table; `updated_at` on mutable tables, set by the application (not a trigger) so tests are deterministic. |
| Enumerations | Small, stable sets: PostgreSQL `ENUM` created by migration (adding values is cheap; removing is not — never remove, deprecate). Sets driven by content (item slots, currencies, quest ids): `text` + FK to a `content` registry table. |
| Money | `bigint` minor units + `char(3)` ISO currency. Never floating point. |
| In-game quantities | `bigint` with `CHECK (>= 0)` where applicable. |
| Soft delete | Only where a user-facing restore exists: `characters.deleted_at` (7-day restore). Everything else is hard-deleted or tombstoned per §11. No generic `is_deleted` flags. |
| Optimistic concurrency | `version integer NOT NULL DEFAULT 0` on aggregate roots edited by more than one path (`characters`, `quest_states`). |
| Text | `text` with `CHECK (char_length(..) <= n)`; `citext` for case-insensitive unique values. |
| IP addresses | `inet`, truncated before storage where stated (/24 IPv4, /48 IPv6). |
| Comments | Every table and non-obvious column carries a `COMMENT ON`. |
| Extensions | `citext`, `pgcrypto` (digests). Nothing else without an ADR. |

### 3.1 JSONB policy

**Allowed**
- `content.*.body` — versioned definition payloads validated by Zod before publication.
- `*.metadata` / `details` on ledgers, events and audit rows — descriptive context that is never queried for business decisions.
- `player.dungeon_runs.summary` — immutable end-of-run summary.
- `commerce.payment_events.payload` — the provider's event as received.

**Not allowed**
- Balances, item ownership, item affixes, equipment, quest state, narrative decisions, entitlements, progression. These are relational columns and rows.
- Any "character blob" or "save file" column. The whole game state of a player is never one document.

Rule of thumb: if application logic branches on it, or two transactions could update different parts of it, it is not JSONB.

## 4. Schema designs

### 4.1 `account`

```mermaid
erDiagram
  accounts ||--o{ identity_links : has
  accounts ||--o{ web_sessions : has
  accounts ||--o{ devices : has
  devices ||--o{ web_sessions : used_by
  accounts ||--o{ sanctions : receives
  accounts ||--|| privacy_settings : has
  accounts ||--o{ consents : gives
  accounts ||--o{ export_requests : makes
  accounts ||--o{ deletion_requests : makes
```

```sql
CREATE TYPE account.account_status AS ENUM
  ('pending_verification','active','suspended','banned','locked','deletion_pending','deleted');

CREATE TABLE account.accounts (
  id               uuid PRIMARY KEY,
  public_id        text NOT NULL UNIQUE CHECK (public_id ~ '^[a-z2-7]{12}$'),
  idp_subject      text UNIQUE,                 -- Keycloak sub; NULL after deletion
  status           account.account_status NOT NULL DEFAULT 'active',
  status_changed_at timestamptz NOT NULL DEFAULT now(),
  email_hash       bytea,                       -- SHA-256(pepper || lower(email)); support lookup only; NULL after deletion
  country_code     char(2),                     -- from provider/tax needs only; nullable
  age_gate_passed_at timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  last_login_at    timestamptz,
  deleted_at       timestamptz
);
-- The plaintext email lives only in Keycloak.

CREATE TABLE account.identity_links (            -- read-model mirror of Keycloak federated identities
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  provider      text NOT NULL CHECK (provider IN ('password','passkey','google','discord')),
  provider_subject_hash bytea,                   -- hash of provider user id; NULL for password/passkey
  label         text,
  linked_at     timestamptz NOT NULL DEFAULT now(),
  unlinked_at   timestamptz,
  UNIQUE (account_id, provider, provider_subject_hash)
);
CREATE INDEX ON account.identity_links (account_id) WHERE unlinked_at IS NULL;

CREATE TABLE account.devices (
  id             uuid PRIMARY KEY,
  account_id     uuid NOT NULL REFERENCES account.accounts(id),
  device_id_hash bytea NOT NULL,
  label          text CHECK (char_length(label) <= 60),
  user_agent_summary text CHECK (char_length(user_agent_summary) <= 200),
  first_seen_at  timestamptz NOT NULL DEFAULT now(),
  last_seen_at   timestamptz NOT NULL DEFAULT now(),
  removed_at     timestamptz,
  UNIQUE (account_id, device_id_hash)
);

CREATE TABLE account.web_sessions (
  id               uuid PRIMARY KEY,
  session_id_hash  bytea NOT NULL UNIQUE,        -- SHA-256 of cookie value
  prev_session_id_hash bytea,                    -- valid for 60 s after rotation
  account_id       uuid NOT NULL REFERENCES account.accounts(id),
  device_id        uuid REFERENCES account.devices(id),
  app              text NOT NULL CHECK (app IN ('play','account')),
  idp_session_id   text NOT NULL,                -- Keycloak sid
  refresh_token_enc bytea NOT NULL,              -- AES-256-GCM
  enc_key_id       text NOT NULL,
  access_expires_at timestamptz NOT NULL,
  csrf_secret      bytea NOT NULL,
  acr              text,
  auth_time        timestamptz NOT NULL,
  ip_truncated     inet,
  user_agent       text CHECK (char_length(user_agent) <= 400),
  created_at       timestamptz NOT NULL DEFAULT now(),
  last_seen_at     timestamptz NOT NULL DEFAULT now(),
  idle_expires_at  timestamptz NOT NULL,
  absolute_expires_at timestamptz NOT NULL,
  revoked_at       timestamptz,
  revoke_reason    text
);
CREATE INDEX ON account.web_sessions (account_id) WHERE revoked_at IS NULL;
CREATE INDEX ON account.web_sessions (idp_session_id);
CREATE INDEX ON account.web_sessions (absolute_expires_at);

CREATE TYPE account.sanction_type AS ENUM ('warning','mute','suspension','ban','security_lock');
CREATE TABLE account.sanctions (
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  type          account.sanction_type NOT NULL,
  reason_code   text NOT NULL,
  player_message text NOT NULL,
  internal_note text,
  starts_at     timestamptz NOT NULL DEFAULT now(),
  ends_at       timestamptz,                     -- NULL = indefinite
  lifted_at     timestamptz,
  issued_by_staff_id uuid NOT NULL,
  audit_event_id uuid NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON account.sanctions (account_id, starts_at DESC);

CREATE TABLE account.privacy_settings (
  account_id          uuid PRIMARY KEY REFERENCES account.accounts(id),
  profile_visibility  text NOT NULL DEFAULT 'friends' CHECK (profile_visibility IN ('public','friends','private')),
  show_online_status  boolean NOT NULL DEFAULT true,
  allow_friend_requests boolean NOT NULL DEFAULT true,
  show_on_leaderboards boolean NOT NULL DEFAULT true,
  show_supporter_badge boolean NOT NULL DEFAULT false,
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE account.consents (
  id          uuid PRIMARY KEY,
  account_id  uuid NOT NULL REFERENCES account.accounts(id),
  purpose     text NOT NULL CHECK (purpose IN ('terms','privacy_policy','analytics','rewarded_ads','marketing_email')),
  document_version text NOT NULL,
  granted     boolean NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);  -- append-only history; current state = latest row per (account, purpose)
CREATE INDEX ON account.consents (account_id, purpose, recorded_at DESC);

CREATE TABLE account.export_requests (
  id           uuid PRIMARY KEY,
  account_id   uuid NOT NULL REFERENCES account.accounts(id),
  status       text NOT NULL CHECK (status IN ('queued','running','ready','expired','failed')),
  object_key   text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  ready_at     timestamptz,
  expires_at   timestamptz,
  downloaded_at timestamptz
);

CREATE TABLE account.deletion_requests (
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  status        text NOT NULL CHECK (status IN ('pending','cancelled','running','completed','failed')),
  requested_at  timestamptz NOT NULL DEFAULT now(),
  execute_after timestamptz NOT NULL,
  cancelled_at  timestamptz,
  completed_at  timestamptz,
  progress      jsonb NOT NULL DEFAULT '{}'::jsonb   -- per-module purge checkpoints (metadata)
);
CREATE UNIQUE INDEX ON account.deletion_requests (account_id) WHERE status IN ('pending','running');
```

Brief entities covered: **Accounts, Identity provider links, Sessions**.

### 4.2 `player`

```mermaid
erDiagram
  profiles ||--o{ friendships : has
  profiles ||--o{ blocks : sets
  profiles ||--o{ player_reports : files
  profiles ||--o{ achievements_unlocked : earns
  profiles ||--o{ season_progress : tracks
  season_progress ||--o{ season_reward_claims : claims
  profiles ||--o{ session_tickets : requests
  parties ||--o{ party_members : contains
  parties ||--o{ dungeon_runs : starts
  dungeon_runs ||--o{ dungeon_run_participants : includes
```

```sql
CREATE TABLE player.profiles (
  account_id     uuid PRIMARY KEY REFERENCES account.accounts(id),
  display_name   citext NOT NULL CHECK (char_length(display_name) BETWEEN 3 AND 20),
  display_name_normalized text NOT NULL,          -- NFKC + confusable folding
  discriminator  smallint NOT NULL CHECK (discriminator BETWEEN 1 AND 9999),
  display_name_changed_at timestamptz,
  banner_cosmetic_id text REFERENCES content.cosmetic_definitions(id),
  badge_cosmetic_id  text REFERENCES content.cosmetic_definitions(id),
  frame_cosmetic_id  text REFERENCES content.cosmetic_definitions(id),
  playtime_seconds bigint NOT NULL DEFAULT 0 CHECK (playtime_seconds >= 0),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (display_name_normalized, discriminator)
);

CREATE TABLE player.friendships (                -- one row per pair; low id first
  account_low   uuid NOT NULL REFERENCES account.accounts(id),
  account_high  uuid NOT NULL REFERENCES account.accounts(id),
  status        text NOT NULL CHECK (status IN ('pending','accepted')),
  requested_by  uuid NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  accepted_at   timestamptz,
  PRIMARY KEY (account_low, account_high),
  CHECK (account_low < account_high),
  CHECK (requested_by IN (account_low, account_high))
);
CREATE INDEX ON player.friendships (account_high);

CREATE TABLE player.blocks (
  blocker_id uuid NOT NULL REFERENCES account.accounts(id),
  blocked_id uuid NOT NULL REFERENCES account.accounts(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);
CREATE INDEX ON player.blocks (blocked_id);

CREATE TABLE player.player_reports (
  id            uuid PRIMARY KEY,
  reporter_id   uuid NOT NULL REFERENCES account.accounts(id),
  reported_id   uuid NOT NULL REFERENCES account.accounts(id),
  category      text NOT NULL CHECK (category IN ('cheating','harassment','offensive_name','exploiting','other')),
  description   text CHECK (char_length(description) <= 2000),
  dungeon_run_id uuid,
  status        text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_review','actioned','dismissed')),
  resolved_by_staff_id uuid,
  resolved_at   timestamptz,
  resolution_note text,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON player.player_reports (status, created_at);
CREATE INDEX ON player.player_reports (reported_id, created_at DESC);

CREATE TABLE player.achievements_unlocked (
  account_id     uuid NOT NULL REFERENCES account.accounts(id),
  achievement_id text NOT NULL REFERENCES content.achievement_definitions(id),
  character_id   uuid,                              -- character that earned it, if any
  unlocked_at    timestamptz NOT NULL DEFAULT now(),
  source_ref     text NOT NULL,                     -- e.g. run id / quest id (idempotency)
  PRIMARY KEY (account_id, achievement_id)
);
CREATE TABLE player.achievement_progress (
  account_id     uuid NOT NULL REFERENCES account.accounts(id),
  achievement_id text NOT NULL REFERENCES content.achievement_definitions(id),
  progress       bigint NOT NULL DEFAULT 0 CHECK (progress >= 0),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, achievement_id)
);

CREATE TABLE player.season_progress (
  account_id   uuid NOT NULL REFERENCES account.accounts(id),
  season_id    text NOT NULL REFERENCES content.season_definitions(id),
  season_xp    bigint NOT NULL DEFAULT 0 CHECK (season_xp >= 0),
  tier         integer NOT NULL DEFAULT 0 CHECK (tier >= 0),
  has_premium_track boolean NOT NULL DEFAULT false, -- cache of a commerce entitlement; commerce is the truth
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, season_id)
);
CREATE TABLE player.season_reward_claims (
  account_id  uuid NOT NULL,
  season_id   text NOT NULL,
  tier        integer NOT NULL,
  track       text NOT NULL CHECK (track IN ('free','premium')),
  claimed_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, season_id, tier, track),
  FOREIGN KEY (account_id, season_id) REFERENCES player.season_progress(account_id, season_id)
);

-- Game session sub-area ------------------------------------------------------
CREATE TABLE player.session_tickets (
  id            uuid PRIMARY KEY,
  ticket_hash   bytea NOT NULL UNIQUE,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  character_id  uuid NOT NULL REFERENCES character.characters(id),
  intent        text NOT NULL CHECK (intent IN ('create_party','join_invite','matchmake','rejoin')),
  intent_ref    text,                               -- invite code or run id
  issued_at     timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz NOT NULL,
  consumed_at   timestamptz,
  consumed_by   text                                -- game-server node id
);
CREATE INDEX ON player.session_tickets (expires_at);

CREATE TABLE player.parties (
  id           uuid PRIMARY KEY,
  leader_account_id uuid NOT NULL REFERENCES account.accounts(id),
  invite_code_hash bytea UNIQUE,
  is_private   boolean NOT NULL DEFAULT true,
  status       text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_run','disbanded')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  disbanded_at timestamptz
);
CREATE TABLE player.party_members (
  party_id     uuid NOT NULL REFERENCES player.parties(id),
  account_id   uuid NOT NULL REFERENCES account.accounts(id),
  character_id uuid NOT NULL REFERENCES character.characters(id),
  joined_at    timestamptz NOT NULL DEFAULT now(),
  left_at      timestamptz,
  PRIMARY KEY (party_id, account_id, joined_at)
);
CREATE UNIQUE INDEX party_one_active ON player.party_members (account_id) WHERE left_at IS NULL;
-- Party size 1–4 is enforced in the transaction that inserts a member (lock party row, count active).

CREATE TABLE player.dungeon_runs (
  id            uuid PRIMARY KEY,
  party_id      uuid REFERENCES player.parties(id),
  dungeon_id    text NOT NULL REFERENCES content.dungeon_definitions(id),
  difficulty_tier integer NOT NULL CHECK (difficulty_tier >= 0),
  content_version_id uuid NOT NULL REFERENCES content.content_versions(id),
  layout_seed   bigint NOT NULL,
  server_node   text NOT NULL,
  status        text NOT NULL DEFAULT 'open' CHECK (status IN ('open','completed','failed','abandoned','crashed')),
  started_at    timestamptz NOT NULL DEFAULT now(),
  ended_at      timestamptz,
  duration_ms   bigint,
  summary       jsonb                                -- immutable end-of-run summary
);
CREATE INDEX ON player.dungeon_runs (status) WHERE status = 'open';
CREATE INDEX ON player.dungeon_runs (dungeon_id, difficulty_tier, duration_ms) WHERE status = 'completed';

CREATE TABLE player.dungeon_run_participants (
  run_id       uuid NOT NULL REFERENCES player.dungeon_runs(id),
  account_id   uuid NOT NULL REFERENCES account.accounts(id),
  character_id uuid NOT NULL REFERENCES character.characters(id),
  joined_at    timestamptz NOT NULL DEFAULT now(),
  left_at      timestamptz,
  deaths       integer NOT NULL DEFAULT 0,
  last_checkpoint integer NOT NULL DEFAULT 0,
  PRIMARY KEY (run_id, character_id)
);
CREATE INDEX ON player.dungeon_run_participants (account_id, joined_at DESC);
```

Brief entities covered: **Player profiles, Friends, Player reports, Achievements, Seasonal progress, Party records, Dungeon runs** (and game-session tickets).

### 4.3 `character`

```mermaid
erDiagram
  characters ||--|| character_stats : has
  characters ||--|| character_progression : has
  characters ||--o{ character_skills : learns
  characters ||--o{ quest_states : tracks
  quest_states ||--o{ quest_objective_states : contains
  characters ||--o{ narrative_decisions : makes
  characters ||--o{ narrative_flags : holds
  characters ||--o{ faction_reputation : holds
  characters ||--o{ npc_relationships : holds
  characters ||--o{ boss_encounters : fights
  characters ||--o{ lore_discoveries : finds
```

```sql
CREATE TABLE character.characters (
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  class_id      text NOT NULL REFERENCES content.class_definitions(id),  -- warden|druid|ravager|necromancer
  slot          smallint NOT NULL CHECK (slot BETWEEN 1 AND 12),
  appearance_cosmetic_id text REFERENCES content.cosmetic_definitions(id),
  created_content_version_id uuid NOT NULL REFERENCES content.content_versions(id),
  version       integer NOT NULL DEFAULT 0,
  playtime_seconds bigint NOT NULL DEFAULT 0,
  last_played_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  deleted_at    timestamptz                         -- soft delete, 7-day restore
);
CREATE UNIQUE INDEX ON character.characters (account_id, slot) WHERE deleted_at IS NULL;
CREATE INDEX ON character.characters (account_id);
-- Characters are canonical named protagonists per class; there is no free-text character name.

CREATE TABLE character.character_stats (           -- allocated attributes only; derived stats are computed
  character_id uuid PRIMARY KEY REFERENCES character.characters(id),
  might        integer NOT NULL DEFAULT 0 CHECK (might >= 0),
  grace      integer NOT NULL DEFAULT 0 CHECK (grace >= 0),
  resolve      integer NOT NULL DEFAULT 0 CHECK (resolve >= 0),
  insight   integer NOT NULL DEFAULT 0 CHECK (insight >= 0),
  unspent_attribute_points integer NOT NULL DEFAULT 0 CHECK (unspent_attribute_points >= 0),
  updated_at   timestamptz NOT NULL DEFAULT now()
);  -- attribute names are placeholders pending MASTER_DESIGN_DOCUMENT; one column per attribute, not JSON

CREATE TABLE character.character_progression (
  character_id uuid PRIMARY KEY REFERENCES character.characters(id),
  level        integer NOT NULL DEFAULT 1 CHECK (level >= 1),
  experience   bigint  NOT NULL DEFAULT 0 CHECK (experience >= 0),
  unspent_skill_points integer NOT NULL DEFAULT 0 CHECK (unspent_skill_points >= 0),
  highest_difficulty_tier integer NOT NULL DEFAULT 0,
  campaign_chapter_id text REFERENCES content.chapter_definitions(id),
  deaths       integer NOT NULL DEFAULT 0,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE character.character_skills (
  character_id uuid NOT NULL REFERENCES character.characters(id),
  skill_id     text NOT NULL REFERENCES content.skill_definitions(id),
  rank         integer NOT NULL CHECK (rank >= 1),
  slot         smallint,                            -- action-bar slot if equipped
  learned_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, skill_id)
);
CREATE UNIQUE INDEX ON character.character_skills (character_id, slot) WHERE slot IS NOT NULL;

CREATE TYPE character.quest_status AS ENUM ('available','active','completed','failed','abandoned');
CREATE TABLE character.quest_states (
  character_id  uuid NOT NULL REFERENCES character.characters(id),
  quest_id      text NOT NULL REFERENCES content.quest_definitions(id),
  status        character.quest_status NOT NULL,
  current_stage text NOT NULL,                       -- stage id within the quest definition
  outcome       text,                                -- branch id when completed
  started_content_version_id uuid NOT NULL REFERENCES content.content_versions(id),
  version       integer NOT NULL DEFAULT 0,
  started_at    timestamptz,
  completed_at  timestamptz,
  rewards_granted_at timestamptz,                    -- set once; rewards are idempotent on (character, quest)
  updated_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, quest_id)
);
CREATE INDEX ON character.quest_states (character_id, status);

CREATE TABLE character.quest_objective_states (
  character_id uuid NOT NULL,
  quest_id     text NOT NULL,
  objective_id text NOT NULL,
  progress     integer NOT NULL DEFAULT 0 CHECK (progress >= 0),
  is_complete  boolean NOT NULL DEFAULT false,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, quest_id, objective_id),
  FOREIGN KEY (character_id, quest_id) REFERENCES character.quest_states(character_id, quest_id)
);

CREATE TABLE character.narrative_decisions (        -- append-only: one row per decision point, never updated
  id            uuid PRIMARY KEY,
  character_id  uuid NOT NULL REFERENCES character.characters(id),
  decision_id   text NOT NULL REFERENCES content.decision_definitions(id),
  choice_id     text NOT NULL,
  quest_id      text REFERENCES content.quest_definitions(id),
  content_version_id uuid NOT NULL REFERENCES content.content_versions(id),
  decided_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (character_id, decision_id)
);

CREATE TABLE character.narrative_flags (            -- typed key/value consequence state (flag.*)
  character_id uuid NOT NULL REFERENCES character.characters(id),
  flag_id      text NOT NULL REFERENCES content.flag_definitions(id),
  bool_value   boolean,
  int_value    integer,
  text_value   text,
  set_by       text NOT NULL,                       -- quest/decision/dialogue id that set it
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, flag_id),
  CHECK (num_nonnulls(bool_value, int_value, text_value) = 1)
);

CREATE TABLE character.faction_reputation (
  character_id uuid NOT NULL REFERENCES character.characters(id),
  faction_id   text NOT NULL REFERENCES content.faction_definitions(id),
  reputation   integer NOT NULL DEFAULT 0,
  standing     text NOT NULL DEFAULT 'neutral',     -- derived tier cached for queries
  is_allied    boolean NOT NULL DEFAULT false,       -- optional allegiance
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, faction_id)
);
CREATE TABLE character.reputation_events (          -- append-only history of changes
  id uuid PRIMARY KEY, character_id uuid NOT NULL, faction_id text NOT NULL,
  delta integer NOT NULL, source_ref text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (character_id, faction_id, source_ref)
);

CREATE TABLE character.npc_relationships (
  character_id uuid NOT NULL REFERENCES character.characters(id),
  npc_id       text NOT NULL REFERENCES content.npc_definitions(id),
  affinity     integer NOT NULL DEFAULT 0,
  state        text NOT NULL DEFAULT 'unmet',
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, npc_id)
);

CREATE TABLE character.boss_encounters (
  id            uuid PRIMARY KEY,
  character_id  uuid NOT NULL REFERENCES character.characters(id),
  boss_id       text NOT NULL REFERENCES content.boss_definitions(id),
  dungeon_run_id uuid NOT NULL,                      -- soft reference to player.dungeon_runs
  difficulty_tier integer NOT NULL,
  result        text NOT NULL CHECK (result IN ('victory','defeat','spared','abandoned')),
  party_size    smallint NOT NULL CHECK (party_size BETWEEN 1 AND 4),
  duration_ms   bigint,
  deaths        integer NOT NULL DEFAULT 0,
  phase_reached smallint,
  occurred_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (character_id, boss_id, dungeon_run_id)
);
CREATE INDEX ON character.boss_encounters (character_id, boss_id, result);

CREATE TABLE character.lore_discoveries (
  character_id uuid NOT NULL REFERENCES character.characters(id),
  lore_id      text NOT NULL REFERENCES content.lore_definitions(id),
  discovered_at timestamptz NOT NULL DEFAULT now(),
  source_ref   text,
  PRIMARY KEY (character_id, lore_id)
);
```

Brief entities covered: **Characters, Character statistics, Character progression, Quest states, Narrative decisions, Faction relationships (per-character), Boss encounters.**

### 4.4 `inventory`

```mermaid
erDiagram
  item_instances ||--o{ item_instance_affixes : has
  item_instances ||--o| equipment : equipped_as
  wallets ||--o{ currency_ledger : records
  item_instances ||--o{ item_ledger : records
  idempotency_keys }o--|| item_ledger : guards
```

```sql
CREATE TYPE inventory.item_location AS ENUM ('bag','stash','equipped','pending','destroyed');

CREATE TABLE inventory.item_instances (
  id            uuid PRIMARY KEY,
  character_id  uuid NOT NULL REFERENCES character.characters(id),
  account_id    uuid NOT NULL REFERENCES account.accounts(id),   -- denormalised for stash/ownership checks
  item_def_id   text NOT NULL REFERENCES content.item_definitions(id),
  content_version_id uuid NOT NULL REFERENCES content.content_versions(id),  -- version it was rolled under
  rarity        text NOT NULL,
  item_level    integer NOT NULL CHECK (item_level >= 1),
  quantity      integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),             -- >1 only for stackables
  location      inventory.item_location NOT NULL DEFAULT 'bag',
  bag_slot      smallint,
  roll_seed     bigint NOT NULL,                     -- reproducibility/audit of the roll
  enchant_count smallint NOT NULL DEFAULT 0,
  is_bound      boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  destroyed_at  timestamptz
);
CREATE INDEX ON inventory.item_instances (character_id, location) WHERE location <> 'destroyed';
CREATE UNIQUE INDEX ON inventory.item_instances (character_id, location, bag_slot)
  WHERE bag_slot IS NOT NULL AND location IN ('bag','stash');

CREATE TABLE inventory.item_instance_affixes (
  item_instance_id uuid NOT NULL REFERENCES inventory.item_instances(id),
  position      smallint NOT NULL,
  affix_def_id  text NOT NULL REFERENCES content.affix_definitions(id),
  tier          smallint NOT NULL,
  rolled_value  integer NOT NULL,                    -- fixed-point; scale defined by the affix definition
  source        text NOT NULL CHECK (source IN ('drop','craft','enchant')),
  PRIMARY KEY (item_instance_id, position)
);

CREATE TABLE inventory.equipment (
  character_id     uuid NOT NULL REFERENCES character.characters(id),
  slot_id          text NOT NULL REFERENCES content.equipment_slots(id),
  item_instance_id uuid NOT NULL UNIQUE REFERENCES inventory.item_instances(id),
  equipped_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, slot_id)
);  -- UNIQUE(item_instance_id): an item can occupy at most one slot, ever.

CREATE TABLE inventory.wallets (
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  character_id  uuid REFERENCES character.characters(id),   -- NULL = account-wide currency
  currency_id   text NOT NULL REFERENCES content.currency_definitions(id),
  balance       bigint NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (account_id, character_id, currency_id)
);

CREATE TABLE inventory.currency_ledger (            -- APPEND-ONLY, partitioned by month
  id            uuid NOT NULL,
  account_id    uuid NOT NULL,
  character_id  uuid,
  currency_id   text NOT NULL,
  delta         bigint NOT NULL CHECK (delta <> 0),
  balance_after bigint NOT NULL CHECK (balance_after >= 0),
  reason        text NOT NULL,                       -- loot|quest_reward|craft_cost|vendor|season|staff_grant|refund_clawback|…
  source_type   text NOT NULL,                       -- run|quest|craft|purchase|admin
  source_ref    text NOT NULL,
  idempotency_key text NOT NULL,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);
CREATE INDEX ON inventory.currency_ledger (account_id, currency_id, created_at DESC);

CREATE TABLE inventory.item_ledger (                -- APPEND-ONLY, partitioned by month
  id            uuid NOT NULL,
  item_instance_id uuid NOT NULL,
  account_id    uuid NOT NULL,
  character_id  uuid NOT NULL,
  event         text NOT NULL CHECK (event IN
                 ('created','picked_up','equipped','unequipped','moved','consumed','crafted_from',
                  'enchanted','salvaged','destroyed','staff_granted','staff_removed')),
  quantity_delta integer NOT NULL DEFAULT 0,
  source_type   text NOT NULL,
  source_ref    text NOT NULL,
  idempotency_key text NOT NULL,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);
CREATE INDEX ON inventory.item_ledger (item_instance_id, created_at);
CREATE INDEX ON inventory.item_ledger (account_id, created_at DESC);

CREATE TABLE inventory.idempotency_keys (           -- not partitioned: global uniqueness is the point
  key           text PRIMARY KEY,                    -- e.g. 'reward:<run>:<character>:<seq>'
  operation     text NOT NULL,
  account_id    uuid NOT NULL,
  result_digest bytea NOT NULL,                      -- hash of the committed result
  result        jsonb NOT NULL,                      -- response to replay (ids only)
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON inventory.idempotency_keys (created_at);   -- pruned after 90 days
```

Brief entities covered: **Inventory, Equipment, Item instances, Item affixes, Currency transactions.** (Static **Items** live in `content`.)

### 4.5 `commerce` *(Phase 7)*

```mermaid
erDiagram
  customers ||--o{ purchases : makes
  purchases ||--o{ purchase_items : contains
  purchases ||--o{ payment_events : driven_by
  purchases ||--o{ entitlements : grants
  subscriptions ||--o{ entitlements : grants
  entitlements ||--o{ entitlement_ledger : records
  customers ||--o{ subscriptions : holds
```

```sql
CREATE TABLE commerce.customers (
  account_id   uuid PRIMARY KEY REFERENCES account.accounts(id),
  provider     text NOT NULL,
  provider_customer_id text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_customer_id)
);

CREATE TYPE commerce.purchase_status AS ENUM
  ('pending','paid','fulfilled','refunded','partially_refunded','disputed','failed','expired');
CREATE TABLE commerce.purchases (
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  status        commerce.purchase_status NOT NULL DEFAULT 'pending',
  provider      text NOT NULL,
  provider_checkout_id text UNIQUE,
  provider_payment_id  text UNIQUE,
  amount_minor  bigint NOT NULL CHECK (amount_minor >= 0),
  tax_minor     bigint NOT NULL DEFAULT 0,
  currency      char(3) NOT NULL,
  country_code  char(2),
  catalogue_version_id uuid NOT NULL REFERENCES content.content_versions(id),
  created_at    timestamptz NOT NULL DEFAULT now(),
  paid_at       timestamptz,
  fulfilled_at  timestamptz,
  refunded_at   timestamptz,
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON commerce.purchases (account_id, created_at DESC);
CREATE INDEX ON commerce.purchases (status) WHERE status IN ('pending','paid','disputed');

CREATE TABLE commerce.purchase_items (
  purchase_id  uuid NOT NULL REFERENCES commerce.purchases(id),
  sku_id       text NOT NULL REFERENCES content.sku_definitions(id),
  quantity     integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  unit_amount_minor bigint NOT NULL,
  PRIMARY KEY (purchase_id, sku_id)
);

CREATE TABLE commerce.payment_events (              -- APPEND-ONLY
  id            uuid PRIMARY KEY,
  provider      text NOT NULL,
  provider_event_id text NOT NULL,
  event_type    text NOT NULL,
  purchase_id   uuid REFERENCES commerce.purchases(id),
  subscription_id uuid,
  signature_verified boolean NOT NULL,
  payload       jsonb NOT NULL,                      -- as received; contains no card data by provider design
  received_at   timestamptz NOT NULL DEFAULT now(),
  processed_at  timestamptz,
  process_result text,
  UNIQUE (provider, provider_event_id)
);

CREATE TYPE commerce.subscription_status AS ENUM ('incomplete','active','past_due','canceled','expired');
CREATE TABLE commerce.subscriptions (
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  plan_sku_id   text NOT NULL REFERENCES content.sku_definitions(id),
  provider      text NOT NULL,
  provider_subscription_id text NOT NULL,
  status        commerce.subscription_status NOT NULL,
  current_period_start timestamptz,
  current_period_end   timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  canceled_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_subscription_id)
);
CREATE UNIQUE INDEX ON commerce.subscriptions (account_id) WHERE status IN ('active','past_due');

CREATE TABLE commerce.entitlements (
  id            uuid PRIMARY KEY,
  account_id    uuid NOT NULL REFERENCES account.accounts(id),
  entitlement_id text NOT NULL REFERENCES content.entitlement_definitions(id),  -- cosmetic, season premium track, supporter
  source_type   text NOT NULL CHECK (source_type IN ('purchase','subscription','season','promo','staff_grant')),
  purchase_id   uuid REFERENCES commerce.purchases(id),
  subscription_id uuid REFERENCES commerce.subscriptions(id),
  source_ref    text NOT NULL,
  granted_at    timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz,
  revoked_at    timestamptz,
  revoke_reason text,
  UNIQUE (account_id, entitlement_id, source_type, source_ref)
);
CREATE INDEX ON commerce.entitlements (account_id) WHERE revoked_at IS NULL;

CREATE TABLE commerce.entitlement_ledger (          -- APPEND-ONLY
  id uuid PRIMARY KEY, entitlement_row_id uuid NOT NULL, account_id uuid NOT NULL,
  event text NOT NULL CHECK (event IN ('granted','renewed','expired','revoked','restored')),
  cause_type text NOT NULL, cause_ref text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

`content.entitlement_definitions.kind` is constrained to cosmetic and account-decoration kinds; there is no kind that maps to a combat item. Brief entities covered: **Purchases, Entitlements, Subscriptions.**

### 4.6 `content` (static definitions)

```mermaid
erDiagram
  content_versions ||--o{ definition_revisions : contains
  item_definitions ||--o{ definition_revisions : described_by
  quest_definitions ||--o{ definition_revisions : described_by
  faction_definitions ||--o{ faction_relationships : relates
  season_definitions ||--o{ scheduled_events : schedules
```

Two layers:

1. **Registry tables** — one per kind, holding the immutable identity (stable `text` id, never reused or renamed) plus the few columns other schemas need for constraints or queries. These are FK targets.
2. **Definition revisions** — the full versioned payload (JSONB) per id per content version.

```sql
CREATE TABLE content.content_versions (
  id            uuid PRIMARY KEY,
  semver        text NOT NULL UNIQUE,                -- e.g. 1.4.0
  manifest_checksum bytea NOT NULL,                  -- SHA-256 of the canonical manifest
  schema_version integer NOT NULL,                   -- Zod schema generation it was validated against
  status        text NOT NULL CHECK (status IN ('draft','validated','staged','active','retired','rolled_back')),
  min_client_build text,
  notes         text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  activated_at  timestamptz,
  retired_at    timestamptz,
  activated_by_audit_event_id uuid
);
CREATE UNIQUE INDEX one_active_version ON content.content_versions ((true)) WHERE status = 'active';

-- Registry tables (same shape; kind-specific columns shown)
CREATE TABLE content.item_definitions      (id text PRIMARY KEY CHECK (id ~ '^item\.[a-z0-9_.]+$'),
                                            base_type text NOT NULL, slot_id text, is_stackable boolean NOT NULL DEFAULT false,
                                            introduced_in uuid NOT NULL REFERENCES content.content_versions(id), retired_in uuid);
CREATE TABLE content.affix_definitions     (id text PRIMARY KEY, introduced_in uuid NOT NULL, retired_in uuid);
CREATE TABLE content.equipment_slots       (id text PRIMARY KEY, sort_order smallint NOT NULL);
CREATE TABLE content.currency_definitions  (id text PRIMARY KEY, scope text NOT NULL CHECK (scope IN ('character','account')),
                                            is_purchasable boolean NOT NULL DEFAULT false);
CREATE TABLE content.class_definitions     (id text PRIMARY KEY);
CREATE TABLE content.skill_definitions     (id text PRIMARY KEY, class_id text NOT NULL REFERENCES content.class_definitions(id));
CREATE TABLE content.quest_definitions     (id text PRIMARY KEY CHECK (id ~ '^(mq|fq|pq|sq|we)\.[a-z0-9_.]+$'),
                                            quest_type text NOT NULL, introduced_in uuid NOT NULL, retired_in uuid);
CREATE TABLE content.chapter_definitions   (id text PRIMARY KEY, age smallint NOT NULL, sort_order integer NOT NULL);
CREATE TABLE content.decision_definitions  (id text PRIMARY KEY, quest_id text REFERENCES content.quest_definitions(id));
CREATE TABLE content.flag_definitions      (id text PRIMARY KEY CHECK (id ~ '^flag\.'), value_type text NOT NULL CHECK (value_type IN ('bool','int','text')));
CREATE TABLE content.faction_definitions   (id text PRIMARY KEY CHECK (id ~ '^faction\.'));
CREATE TABLE content.npc_definitions       (id text PRIMARY KEY CHECK (id ~ '^npc\.'));
CREATE TABLE content.boss_definitions      (id text PRIMARY KEY CHECK (id ~ '^(boss|elite)\.'));
CREATE TABLE content.dungeon_definitions   (id text PRIMARY KEY, region_id text NOT NULL);
CREATE TABLE content.lore_definitions      (id text PRIMARY KEY CHECK (id ~ '^lore\.'));
CREATE TABLE content.achievement_definitions (id text PRIMARY KEY);
CREATE TABLE content.cosmetic_definitions  (id text PRIMARY KEY, kind text NOT NULL);
CREATE TABLE content.entitlement_definitions (id text PRIMARY KEY,
                                            kind text NOT NULL CHECK (kind IN ('cosmetic','season_premium_track','supporter','profile_decoration')));
CREATE TABLE content.sku_definitions       (id text PRIMARY KEY);
CREATE TABLE content.season_definitions    (id text PRIMARY KEY, starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL, CHECK (ends_at > starts_at));

CREATE TABLE content.definition_revisions (
  kind          text NOT NULL,                       -- item|affix|quest|dialogue|enemy|boss|loot_table|faction|…
  definition_id text NOT NULL,
  content_version_id uuid NOT NULL REFERENCES content.content_versions(id),
  body          jsonb NOT NULL,                      -- validated payload
  checksum      bytea NOT NULL,
  PRIMARY KEY (kind, definition_id, content_version_id)
);
CREATE INDEX ON content.definition_revisions (content_version_id, kind);

CREATE TABLE content.faction_relationships (        -- baseline matrix from FACTIONS_AND_RELIGIONS.md
  faction_a  text NOT NULL REFERENCES content.faction_definitions(id),
  faction_b  text NOT NULL REFERENCES content.faction_definitions(id),
  content_version_id uuid NOT NULL REFERENCES content.content_versions(id),
  disposition smallint NOT NULL CHECK (disposition BETWEEN -2 AND 2),
  PRIMARY KEY (faction_a, faction_b, content_version_id),
  CHECK (faction_a < faction_b)
);

CREATE TABLE content.scheduled_events (
  id          uuid PRIMARY KEY,
  event_def_id text NOT NULL,
  season_id   text REFERENCES content.season_definitions(id),
  starts_at   timestamptz NOT NULL,
  ends_at     timestamptz NOT NULL,
  status      text NOT NULL CHECK (status IN ('scheduled','active','ended','cancelled')),
  created_by_audit_event_id uuid NOT NULL,
  CHECK (ends_at > starts_at)
);

CREATE TABLE content.feature_flags (
  key        text PRIMARY KEY,
  is_enabled boolean NOT NULL DEFAULT false,
  rollout_percent smallint NOT NULL DEFAULT 0 CHECK (rollout_percent BETWEEN 0 AND 100),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by_audit_event_id uuid
);
```

Content is authored as files in the repository (`content/`), validated by the `content-validation` CLI, and **published** into these tables by the content pipeline. The database copy exists so that servers load one consistent, checksummed version and so that activation and rollback are atomic. Runtime servers cache the active version in memory. Brief entities covered: **Items (definitions), Quests (definitions), Content versions**, baseline **Faction relationships**.

### 4.7 `audit` and `admin`

```mermaid
erDiagram
  staff_members ||--o{ approvals : requests
  staff_members ||--o{ approvals : decides
  staff_members ||--o{ support_cases : handles
  admin_audit_events }o--|| staff_members : by
  security_events }o--o| accounts : about
```

```sql
CREATE TABLE audit.security_events (                -- APPEND-ONLY, partitioned by month
  id           uuid NOT NULL,
  account_id   uuid,                                 -- NULL for pre-auth events
  event_type   text NOT NULL,                        -- login.success, login.failure, session.revoked, mfa.added, …
  severity     text NOT NULL CHECK (severity IN ('info','notice','warning','critical')),
  source       text NOT NULL,                        -- keycloak|bff|game-server|commerce|job
  session_ref  uuid,
  details      jsonb NOT NULL DEFAULT '{}'::jsonb,   -- never contains secrets, tokens, IPs or user agents
  request_id   text,
  prev_hash    bytea NOT NULL,
  row_hash     bytea NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);
CREATE INDEX ON audit.security_events (account_id, created_at DESC);
CREATE INDEX ON audit.security_events (event_type, created_at DESC);

CREATE TABLE audit.security_event_network (         -- deletable side table: network data outside the hash chain
  event_id     uuid PRIMARY KEY,
  ip_truncated inet,
  user_agent   text CHECK (char_length(user_agent) <= 400),
  created_at   timestamptz NOT NULL DEFAULT now()
);  -- module roles: INSERT only; a retention job role deletes rows older than 90 days
CREATE INDEX ON audit.security_event_network (created_at);

CREATE TABLE audit.admin_audit_events (             -- APPEND-ONLY, partitioned by year
  id           uuid NOT NULL,
  staff_id     uuid NOT NULL,
  staff_role   text NOT NULL,
  action       text NOT NULL,                        -- player.view_pii, sanction.create, grant.item, content.activate, …
  target_type  text NOT NULL,
  target_id    text NOT NULL,
  reason       text NOT NULL,
  ticket_ref   text,
  approval_id  uuid,
  before_digest bytea,
  after_digest  bytea,
  details      jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip           inet NOT NULL,
  request_id   text NOT NULL,
  prev_hash    bytea NOT NULL,
  row_hash     bytea NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);
CREATE INDEX ON audit.admin_audit_events (target_type, target_id, created_at DESC);
CREATE INDEX ON audit.admin_audit_events (staff_id, created_at DESC);

-- Both tables: trigger BEFORE UPDATE OR DELETE OR TRUNCATE → RAISE EXCEPTION.
-- Hash chain: inserts are serialised per stream with pg_advisory_xact_lock(<stream id>);
-- row_hash = sha256(prev_hash || canonical_row). Chain head exported hourly to object-locked storage.

CREATE TABLE admin.staff_members (                  -- mirror of the staff realm; no credentials
  id uuid PRIMARY KEY, idp_subject text NOT NULL UNIQUE, display_name text NOT NULL,
  is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE admin.approvals (                      -- four-eyes workflow
  id uuid PRIMARY KEY, action text NOT NULL, payload jsonb NOT NULL, payload_digest bytea NOT NULL,
  requested_by uuid NOT NULL REFERENCES admin.staff_members(id),
  decided_by uuid REFERENCES admin.staff_members(id),
  status text NOT NULL CHECK (status IN ('pending','approved','rejected','expired','executed')),
  requested_at timestamptz NOT NULL DEFAULT now(), decided_at timestamptz, expires_at timestamptz NOT NULL,
  CHECK (decided_by IS NULL OR decided_by <> requested_by)
);
CREATE TABLE admin.support_cases (
  id uuid PRIMARY KEY, account_id uuid REFERENCES account.accounts(id), category text NOT NULL,
  status text NOT NULL, assigned_to uuid REFERENCES admin.staff_members(id),
  created_at timestamptz NOT NULL DEFAULT now(), closed_at timestamptz
);
```

Brief entities covered: **Security events, Administrative audit records.**

### 4.8 Coverage check against Part XIV

| Brief entity | Table(s) |
|---|---|
| Accounts | `account.accounts` |
| Identity provider links | `account.identity_links` (mirror; truth in Keycloak) |
| Player profiles | `player.profiles` |
| Sessions | `account.web_sessions`, `account.devices`, `player.session_tickets` |
| Security events | `audit.security_events` |
| Characters | `character.characters` |
| Character statistics | `character.character_stats` |
| Character progression | `character.character_progression`, `character.character_skills` |
| Inventory | `inventory.item_instances` (location, slot) |
| Equipment | `inventory.equipment` |
| Items | `content.item_definitions` + `content.definition_revisions` |
| Item instances | `inventory.item_instances` |
| Item affixes | `content.affix_definitions`, `inventory.item_instance_affixes` |
| Currency transactions | `inventory.wallets`, `inventory.currency_ledger` |
| Quests | `content.quest_definitions` + revisions |
| Quest states | `character.quest_states`, `character.quest_objective_states` |
| Narrative decisions | `character.narrative_decisions`, `character.narrative_flags` |
| Faction relationships | `content.faction_relationships` (baseline), `character.faction_reputation`, `character.reputation_events` |
| Achievements | `content.achievement_definitions`, `player.achievements_unlocked`, `player.achievement_progress` |
| Boss encounters | `character.boss_encounters` |
| Dungeon runs | `player.dungeon_runs`, `player.dungeon_run_participants` |
| Party records | `player.parties`, `player.party_members` |
| Friends | `player.friendships`, `player.blocks` |
| Player reports | `player.player_reports` |
| Purchases | `commerce.purchases`, `commerce.purchase_items`, `commerce.payment_events` |
| Entitlements | `commerce.entitlements`, `commerce.entitlement_ledger` |
| Subscriptions | `commerce.subscriptions` |
| Seasonal progress | `player.season_progress`, `player.season_reward_claims` |
| Content versions | `content.content_versions`, `content.definition_revisions` |
| Administrative audit records | `audit.admin_audit_events`, `admin.approvals` |

## 5. Static definitions vs player-owned instances

| | Definitions (`content`) | Instances (module schemas) |
|---|---|---|
| Identity | Stable text id, never reused | UUIDv7 |
| Written by | Content pipeline, on publish | Game and platform, at runtime |
| Mutability | Immutable per content version | Mutable under transaction, with ledger |
| Versioning | New revision per content version | Stores the content version it was created under |
| Example | `item.warden.oathkeeper_tower_shield` with base stats, allowed affix pools | One player's shield: rolled affixes, item level, location |

Rules:
- An instance stores **what was rolled** (affix ids, tiers, values, seed), never a copy of the definition's base data. Base data is resolved from the active content version at load.
- Balance changes to a definition therefore apply to existing items automatically; changes that must **not** apply retroactively are modelled as a new definition id.
- A definition is retired (`retired_in`), never deleted, while any instance references it. Loaders must handle retired definitions (the item still works; it no longer drops).
- If a migration must transform existing instances (for example an affix removed), it is an explicit, reviewed data migration that writes item-ledger rows.

## 6. Ledgers

Three append-only ledgers: `inventory.currency_ledger`, `inventory.item_ledger`, `commerce.entitlement_ledger` (plus `character.reputation_events` and the audit streams).

- Application roles have `INSERT, SELECT` only. A trigger rejects `UPDATE`/`DELETE`.
- Every row names its cause (`source_type`, `source_ref`) and carries the `idempotency_key` of the operation.
- `currency_ledger.balance_after` makes each row self-checking: for an account and currency, rows ordered by `(created_at, id)` must chain.
- State tables (`wallets`, `item_instances`, `entitlements`) are the fast path; ledgers are the truth for disputes and reconciliation. They are written in the **same transaction**.
- Corrections are new rows (`reason = 'staff_grant'` / `'correction'`) referencing the audit event.

## 7. Quest and narrative state that survives reconnects

- Quest state is **persisted at every stage transition**, by the server, in the transaction that evaluates the transition. It is never held only in room memory beyond the current objective tick, and never sent by the client.
- During a run the game-server accumulates objective progress and flushes it at checkpoints (room cleared, objective complete, boss defeated, run end) via `POST /internal/runs/{id}/character-state`, keyed by `(run_id, character_id, checkpoint_seq)`. A reconnect reloads from the last flush.
- `quest_states` has no "reset" path. Status transitions are constrained to the state machine `available → active → completed | failed | abandoned` (and `abandoned → active` where the definition permits). An attempted regression is rejected by the module and logged.
- `version` (optimistic lock) prevents two rooms or a room and a hub action overwriting each other; the loser reloads and re-evaluates.
- `rewards_granted_at` plus the inventory idempotency key `quest:<character>:<quest>` guarantee single reward payout however many times completion is evaluated.
- `narrative_decisions` is append-only with `UNIQUE (character_id, decision_id)`: a decision, once recorded, cannot be changed by replaying the dialogue. Content that allows changing one's mind models it as a *second* decision id.
- `narrative_flags` hold derived consequences; each records `set_by` so continuity tooling can trace it.
- Each state row stores the content version it started under. When content changes a quest's stages, the content version ships a **state migration map** (old stage → new stage) validated by `content-validation`; unmapped stages fail the publish.
- In co-op, quest progress is per character. A shared milestone is applied to each eligible participant in their own row; ineligible participants (prerequisites unmet) receive only run rewards.

## 8. Transactional patterns

All value-changing operations: `BEGIN` (READ COMMITTED) → idempotency guard → lock in fixed order (**wallet → item instances by ascending id → equipment**) → validate → mutate state → write ledger → `COMMIT`. Serialization or deadlock errors are retried up to three times. Parameters are shown as `$n`.

### 8.1 Loot grant (game-server → internal API)

```sql
BEGIN;
-- 1. Idempotency: first writer wins; a replay returns the stored result.
INSERT INTO inventory.idempotency_keys (key, operation, account_id, result_digest, result)
VALUES ($key, 'loot_grant', $account, $digest, $result)
ON CONFLICT (key) DO NOTHING;
-- if 0 rows inserted → SELECT result FROM inventory.idempotency_keys WHERE key = $key; ROLLBACK; return it.

-- 2. (character module has already verified: run open, character is a participant.)
-- 3. Create the instance and its affixes.
INSERT INTO inventory.item_instances
  (id, character_id, account_id, item_def_id, content_version_id, rarity, item_level, location, bag_slot, roll_seed)
VALUES ($item, $character, $account, $def, $cv, $rarity, $ilvl, 'bag', $slot, $seed);
INSERT INTO inventory.item_instance_affixes (item_instance_id, position, affix_def_id, tier, rolled_value, source)
SELECT $item, a.position, a.affix_def_id, a.tier, a.rolled_value, 'drop'
FROM jsonb_to_recordset($affixes) AS a(position smallint, affix_def_id text, tier smallint, rolled_value int);

-- 4. Ledger.
INSERT INTO inventory.item_ledger
  (id, item_instance_id, account_id, character_id, event, source_type, source_ref, idempotency_key)
VALUES ($lid, $item, $account, $character, 'created', 'run', $run, $key);
COMMIT;
```

The unique `(character_id, location, bag_slot)` index makes a full or contested bag slot fail cleanly; the caller picks another slot or routes the item to overflow (`location = 'pending'`).

### 8.2 Equip

```sql
BEGIN;
SELECT id, character_id, location, item_def_id
  FROM inventory.item_instances
 WHERE id = ANY($ids)            -- the new item and the currently equipped one, if any
   AND character_id = $character -- ownership is part of the predicate
 ORDER BY id FOR UPDATE;
-- validate in application: found, location='bag', definition fits slot, class/level requirements.

UPDATE inventory.item_instances SET location = 'bag', bag_slot = $freed_slot, updated_at = now()
 WHERE id = $old_item;                                    -- if a previous item occupied the slot
DELETE FROM inventory.equipment WHERE character_id = $character AND slot_id = $slot;

UPDATE inventory.item_instances SET location = 'equipped', bag_slot = NULL, updated_at = now()
 WHERE id = $new_item AND location = 'bag';               -- 0 rows → abort
INSERT INTO inventory.equipment (character_id, slot_id, item_instance_id) VALUES ($character, $slot, $new_item);

INSERT INTO inventory.item_ledger (id, item_instance_id, account_id, character_id, event, source_type, source_ref, idempotency_key)
VALUES ($l1, $new_item, $account, $character, 'equipped', 'player', $request, $key);
COMMIT;
```

`equipment.item_instance_id UNIQUE` and the row locks make double-equip impossible under concurrency.

### 8.3 Currency spend

```sql
BEGIN;
INSERT INTO inventory.idempotency_keys (...) VALUES (...) ON CONFLICT (key) DO NOTHING;   -- as 8.1

UPDATE inventory.wallets
   SET balance = balance - $cost, updated_at = now()
 WHERE account_id = $account AND character_id IS NOT DISTINCT FROM $character
   AND currency_id = $currency AND balance >= $cost
RETURNING balance;                                         -- 0 rows → insufficient funds → ROLLBACK

INSERT INTO inventory.currency_ledger
  (id, account_id, character_id, currency_id, delta, balance_after, reason, source_type, source_ref, idempotency_key)
VALUES ($lid, $account, $character, $currency, -$cost, $returned_balance, $reason, $source_type, $source_ref, $key);
COMMIT;
```

The conditional `UPDATE` is atomic; the `CHECK (balance >= 0)` is a second line of defence.

### 8.4 Crafting (consume inputs, pay cost, create output)

```sql
BEGIN;
INSERT INTO inventory.idempotency_keys (...) ON CONFLICT (key) DO NOTHING;                -- as 8.1

-- lock order: wallet first, then items by id
UPDATE inventory.wallets SET balance = balance - $cost, updated_at = now()
 WHERE account_id = $account AND character_id IS NOT DISTINCT FROM $character
   AND currency_id = $currency AND balance >= $cost RETURNING balance;

SELECT id, quantity, location FROM inventory.item_instances
 WHERE id = ANY($input_ids) AND character_id = $character AND location IN ('bag','stash')
 ORDER BY id FOR UPDATE;                                   -- must return every requested id

-- consume: decrement stacks or destroy
UPDATE inventory.item_instances
   SET quantity = quantity - c.qty, updated_at = now()
  FROM unnest($input_ids, $input_qtys) AS c(id, qty)
 WHERE item_instances.id = c.id AND item_instances.quantity > c.qty;
UPDATE inventory.item_instances
   SET location = 'destroyed', bag_slot = NULL, destroyed_at = now()
  FROM unnest($input_ids, $input_qtys) AS c(id, qty)
 WHERE item_instances.id = c.id AND item_instances.quantity = c.qty;

-- output rolled by the server with $seed against recipe definition
INSERT INTO inventory.item_instances (...) VALUES (...);
INSERT INTO inventory.item_instance_affixes (...) SELECT ...;

INSERT INTO inventory.currency_ledger (...) VALUES (... -$cost ..., 'craft_cost', 'craft', $craft_id, $key);
INSERT INTO inventory.item_ledger (...)                    -- one 'consumed' row per input, one 'created' row for the output
SELECT ...;
COMMIT;
```

Enchanting is the same pattern with an `UPDATE`/replace on `item_instance_affixes` and an `'enchanted'` ledger row.

### 8.5 Purchase → entitlement (idempotent, webhook-driven)

```sql
-- Step 0, before the transaction: signature verified on the raw body (application code).
BEGIN;
-- 1. De-duplicate the provider event.
INSERT INTO commerce.payment_events
  (id, provider, provider_event_id, event_type, purchase_id, signature_verified, payload)
VALUES ($eid, $provider, $provider_event_id, $type, $purchase, true, $payload)
ON CONFLICT (provider, provider_event_id) DO NOTHING;
-- 0 rows → already handled → COMMIT; respond 200.

-- 2. Lock the purchase and check it against the event.
SELECT id, account_id, status, amount_minor, currency
  FROM commerce.purchases WHERE id = $purchase FOR UPDATE;
-- application: amount/currency/SKU match? status transition legal (pending → paid)? else mark event rejected.

UPDATE commerce.purchases
   SET status = 'fulfilled', provider_payment_id = $payment, paid_at = now(), fulfilled_at = now(), updated_at = now()
 WHERE id = $purchase AND status = 'pending';

-- 3. Grant; unique key makes a second grant impossible even if step 1 were bypassed.
INSERT INTO commerce.entitlements (id, account_id, entitlement_id, source_type, purchase_id, source_ref)
SELECT gen.id, $account, sku.entitlement_id, 'purchase', $purchase, $purchase::text
  FROM ... -- entitlement ids resolved from purchase_items × SKU definitions
ON CONFLICT (account_id, entitlement_id, source_type, source_ref) DO NOTHING
RETURNING id;

INSERT INTO commerce.entitlement_ledger (id, entitlement_row_id, account_id, event, cause_type, cause_ref)
SELECT ..., 'granted', 'payment_event', $provider_event_id FROM ...;

UPDATE commerce.payment_events SET processed_at = now(), process_result = 'fulfilled' WHERE id = $eid;
COMMIT;   -- respond 2xx only after this
```

Refund and dispute events run the mirror image: lock purchase, set status, `UPDATE entitlements SET revoked_at = now()` for that `purchase_id`, write `'revoked'` ledger rows. A SKU that also grants in-game currency calls the inventory interface with idempotency key `purchase:<purchase_id>:<sku>` after commit; a retry job completes it if the process dies between the two.

### 8.6 Cross-module operations

Because modules do not share transactions, multi-module operations follow one rule: **the cause is committed first; effects are idempotent on the cause id; a retry job finishes anything left incomplete.** Example — quest completion: `character` commits `quest_states.status = 'completed'`, then calls `inventory.grantRewards(key = 'quest:<character>:<quest>')`, then sets `rewards_granted_at`. A sweeper finds completed quests with `rewards_granted_at IS NULL` and repeats the call.

## 9. Migrations

- **Tooling:** Drizzle schema files per module (`apps/platform-api/src/modules/<module>/schema.ts`), `drizzle-kit generate` produces SQL files, which are **committed and reviewed**; the generated SQL, not the TypeScript, is the source of truth for what runs. Hand-written SQL migrations are used for things Drizzle does not express (roles, grants, triggers, partitions, `tw_uuid_v7()`).
- **Layout:** one migration stream for the database with files prefixed by sequence and module: `0007_inventory_item_instances.sql`. Applied by `tw_migrator` in a dedicated deploy step, never at application start.
- **Rules**
  1. Forward-only. No edits to an applied migration (CI checks checksums).
  2. **Expand → migrate → contract.** A release may add (nullable column, new table, new index); a later release backfills and switches reads; a still later release removes. Application version N must run against schema N and N+1.
  3. No long locks: `CREATE INDEX CONCURRENTLY`, `ADD CONSTRAINT … NOT VALID` then `VALIDATE`, batched backfills with a throttle, `lock_timeout` set in every migration.
  4. Every migration that changes grants includes the grant statements; a CI test asserts the role matrix of §2.
  5. Destructive steps (drop column/table) require an ADR reference in the file header and a verified backup.
- **Rollback:** there are no down migrations in production. Rollback means deploying the previous application version (possible because of rule 2) and, if the schema itself is at fault, writing a new forward migration. Catastrophic cases use point-in-time recovery (§12).
- **CI:** spin up PostgreSQL 16, apply all migrations from empty, apply again (idempotence of the runner), run the grants test, run `drizzle-kit check` for drift between schema files and SQL.
- **Seed data**
  - *Reference seeds* (equipment slots, currencies, classes): part of content publication, not ad-hoc inserts.
  - *Development seeds:* a script creating fake accounts, characters and items using the same module interfaces as production code; never run outside development.
  - *Test fixtures:* built per test through factories with fixed UUIDs and a fixed clock for determinism.
  - Staging is seeded from synthetic data only; production data is never copied to staging.
- **Content versions** are published by the content pipeline (not by schema migrations): insert `content_versions` as `draft`, insert registry rows and revisions, validate, mark `staged`, then an audited activation flips `active` in one transaction (the partial unique index guarantees a single active version). Rollback re-activates the previous version; instances created under the rolled-back version remain valid because definitions are never deleted.

## 10. Indexing and partitioning

**Indexing principles**
- Index for the queries listed in each module's repository layer; no speculative indexes. Each index in §4 names its query implicitly (owner lookups, open-status scans, leaderboards).
- Partial indexes for "live" subsets (`WHERE revoked_at IS NULL`, `WHERE status = 'open'`) keep hot indexes small.
- UUIDv7 keys insert at the right-hand edge of the B-tree, avoiding the page-split churn of random UUIDs.
- Foreign keys that are used for joins or cascading checks have supporting indexes.
- `pg_stat_statements` reviewed before each phase exit; slow-query log threshold 200 ms.
- Leaderboards read from `dungeon_runs` via a covering partial index at small scale; a materialised leaderboard table is introduced only when measurements require it.

**Partitioning**

| Table | Scheme | Why |
|---|---|---|
| `inventory.currency_ledger`, `inventory.item_ledger` | Range by `created_at`, monthly | Unbounded growth; time-based archival |
| `audit.security_events` | Range, monthly | Retention by dropping partitions |
| `audit.admin_audit_events` | Range, yearly | Low volume, long retention |
| `commerce.payment_events` | Not partitioned | Needs global uniqueness on provider event id; low volume |
| Everything else | Not partitioned | Size does not justify it |

Partitions are created three months ahead by a scheduled job (alert if the next partition is missing). Old ledger partitions are detached and archived to object storage after 24 months, keeping a per-account opening-balance row so chains remain verifiable. Sharding and read replicas are out of scope until a single instance is demonstrably insufficient.

## 11. Retention, deletion and anonymisation

Retention periods are in `SECURITY_ARCHITECTURE.md` §11.4. Scheduled jobs implement them: purge expired tickets (hourly), ended sessions (daily), unverified registrations (daily, via Keycloak), expired exports (daily), security-event network data removal at 90 days (daily), partition drops (monthly).

> Note: `audit.security_events` is append-only, so IP and user-agent removal at 90 days is done by deleting rows from the side table `audit.security_event_network` (§4.7). The hash chain covers the main row only, so deletion does not break verification.

**Account deletion — per-module effect** (each step idempotent; order as listed; Keycloak user deleted last):

| Schema | Action |
|---|---|
| `player` | Delete profile, friendships, blocks, tickets, achievements, season rows, party memberships. Reports filed *by* the account: reporter set to the tombstone. Reports *about* the account: retained until their own retention expires. `dungeon_run_participants`: rows retained (other players' history), now pointing at a tombstoned account. |
| `character` | Hard-delete characters and all dependent rows. |
| `inventory` | Hard-delete item instances, affixes, equipment, wallets, idempotency keys. Ledger rows retained: they contain the account id (now a tombstone) and no personal data. |
| `commerce` | Purchases, payment events and entitlements retained for the legal period with `provider_customer_id` removed from `customers` and the provider asked to delete the customer object where permitted. Payload JSON is scrubbed of email/name fields at ingestion, so nothing further is needed. |
| `account` | Delete sessions, devices, identity links, privacy settings, consents (except the legal record of terms acceptance where required), export requests. `accounts` row becomes a **tombstone**: `status='deleted'`, `idp_subject=NULL`, `email_hash=NULL`, `country_code=NULL`, `deleted_at=now()`. `id` and `public_id` remain so foreign keys and ledgers stay valid. |
| `audit` | Retained (account id only). |
| Keycloak | User deleted (credentials, email, federated links, sessions). |

A tombstoned account id can never be linked back to a person once the Keycloak user is gone and backups have aged out (35 days). A test asserts that after deletion no table contains the test account's email, display name, device hashes or provider ids.

**Character deletion:** `deleted_at` set; hidden everywhere; restorable for 7 days; then a job hard-deletes character rows and inventory, leaving ledgers.

## 12. Backup, restore and point-in-time recovery

| Item | Design |
|---|---|
| Method | Continuous WAL archiving + scheduled base backups using a maintained tool (pgBackRest or WAL-G; ADR at Phase 2), or the managed database's equivalent if a managed service is chosen |
| Targets | RPO ≤ 5 minutes; RTO ≤ 2 hours for full restore (to be validated, then tightened) |
| Schedule | Full weekly, differential daily, WAL continuous; `archive_timeout = 60s` |
| Retention | 35 days of PITR; monthly fulls kept 6 months (subject to deletion obligations — monthly fulls are excluded if legal review requires strict 35-day erasure) |
| Encryption | Client-side before upload; key held separately from DB credentials; storage versioned with object lock |
| Scope | Both databases (`thornwake`, `keycloak`), restored to the **same point in time** so account ↔ `idp_subject` mappings stay consistent |
| Verification | Automated monthly restore into an isolated environment + migration replay + ledger reconciliation + audit-chain verification; results recorded |
| Logical dumps | Nightly `pg_dump` of `content` (small, human-diffable) as a convenience, not a backup strategy |
| Runbooks | Full restore; PITR to just before a bad deploy; single-account logical recovery from a restored copy (audited, staff-approved) |

After any PITR, sessions are revoked globally and the payment reconciliation job is run so that provider events received during the lost window are replayed (the provider retains them).

## 13. Redis

Redis is **optional** and introduced only when a second game-server or platform-api node exists.

| Use | Data | Loss tolerance |
|---|---|---|
| Colyseus presence and matchmaking across nodes | Room listings, seat reservations | Full — rebuilt by nodes |
| Online/party presence | `account → node, party` with TTL | Full |
| Distributed rate-limit counters | Counters with TTL | Full (limits reset) |
| Session-status cache / revocation fan-out | Short-TTL cache; pub/sub invalidation | Full (falls back to PostgreSQL) |
| Cross-node events (kick account, content version changed) | Pub/sub | Messages may be lost; nodes also poll |

**Must never live only in Redis:** accounts, sessions of record, session tickets, characters, quest and narrative state, items, currency balances, ledgers, idempotency keys, purchases, entitlements, audit events, content definitions, sanctions. If Redis is flushed, the worst acceptable outcome is that players re-queue for matchmaking.

Configuration: no persistence required; `maxmemory` with `volatile-ttl` eviction; authentication and TLS on; not reachable from the public network; no PII in keys or values beyond account ids.

## 14. Open decisions (need ADRs)

| # | Decision | Default assumed here |
|---|---|---|
| D-1 | Backup tool vs managed PostgreSQL | Self-managed with pgBackRest |
| D-2 | Final attribute set for `character_stats` | Four placeholder attributes pending `MASTER_DESIGN_DOCUMENT.md` |
| D-3 | Whether a purchasable currency exists | Ledger supports it (`currency_definitions.is_purchasable`); none defined |
| D-4 | Account-wide stash vs per-character only | Supported via `location = 'stash'` and `account_id`; rules in game design |
| D-5 | Characters per account | Up to 12 slots allowed by constraint; product limit set in config |
| D-6 | Ledger archive horizon | 24 months online |
| D-7 | Monthly full-backup retention vs erasure obligations ⚖ | Pending legal review |
