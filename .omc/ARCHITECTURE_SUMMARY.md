# OpenClaw Architecture Summary

**Generated:** 2026-02-05
**Repository:** https://github.com/openclaw/openclaw
**Current Version:** 2026.2.3

---

## Executive Overview

**OpenClaw** is a sophisticated multi-platform messaging gateway and agent runtime system. It's a WhatsApp gateway CLI (with Baileys web integration) that supports Pi RPC agents, extensible plugins, and connects to 30+ messaging channels.

**Key Stats:**

- **2,575** TypeScript/TSX source files
- **913** test files (colocated with sources)
- **611** documentation files (Mintlify-based)
- **33** extension plugins (workspace structure)
- **3** mobile apps (iOS, Android) + macOS app
- **2** core packages (clawdbot, moltbot)
- **51** top-level modules in src/

---

## Part 1: Core Directory Structure

### Root-Level Organization

```
/data/Code/openclaw/
├── src/                    # Main TypeScript source code (51 modules)
├── docs/                   # Mintlify documentation (611 .md files)
├── extensions/             # Plugin system (33 extension packages)
├── apps/                   # Mobile & desktop applications
│   ├── ios/               # SwiftUI iOS app
│   ├── android/           # Kotlin Android app
│   └── macos/             # Swift macOS (menubar + IPC)
├── packages/              # Core packages
│   ├── clawdbot/          # Primary bot package
│   └── moltbot/           # Secondary bot package
├── dist/                  # Compiled output (built via tsdown)
├── skills/                # External skills/tools directory
├── vendor/                # Vendored dependencies
├── test/                  # Integration/e2e tests
├── ui/                    # Web UI assets
├── scripts/               # Build, deployment, utility scripts
├── .github/               # GitHub Actions CI/CD
├── git-hooks/             # Pre-commit hooks
└── patches/               # pnpm patch files for dependencies
```

---

## Part 2: Source Code Modules (51 Total)

### 2.1 Core Infrastructure (10 modules)

| Module        | Purpose                                          | Key Files                                            |
| ------------- | ------------------------------------------------ | ---------------------------------------------------- |
| **agents/**   | Agent system, auth profiles, CLI runner, sandbox | `agent-scope.ts`, `apply-patch.ts`, `auth-health.ts` |
| **gateway/**  | WebSocket gateway, RPC, state management         | `gateway/server.ts`, `gateway/rpc.ts`                |
| **infra/**    | Infrastructure: shell env, runtime guards, logs  | `infra/shell-env.ts`, `infra/agent-events.ts`        |
| **config/**   | Configuration management                         | `config/store.ts`, `config/user-config.ts`           |
| **sessions/** | Session persistence and lifecycle                | `sessions/store.ts`                                  |
| **daemon/**   | Daemon/service process management                | `daemon/service.ts`                                  |
| **process/**  | Process execution and lifecycle                  | `process/runner.ts`                                  |
| **security/** | Security audit, external content checks          | `security/audit.ts`, `security/fix.ts`               |
| **logging/**  | Structured logging system                        | `logging/logger.ts`                                  |
| **types/**    | Global TypeScript type definitions               | `types/*.ts`                                         |

### 2.2 CLI & Commands (2 modules, 100+ commands)

| Module        | Purpose                                                      | Key Files                                                           |
| ------------- | ------------------------------------------------------------ | ------------------------------------------------------------------- |
| **cli/**      | CLI argument parsing, program structure, command routing     | `cli/argv.ts`, `cli/program/`, `cli/run-main.ts`                    |
| **commands/** | 50+ command implementations (agent, channels, sandbox, etc.) | `commands/agent.ts`, `commands/onboard-*.ts`, `commands/doctor*.ts` |

**Major CLI Commands:**

- `openclaw agent` - Manage agents
- `openclaw channels` - Channel configuration
- `openclaw gateway` - Gateway control
- `openclaw doctor` - Diagnostics & migrations
- `openclaw onboard` - Interactive setup
- `openclaw sandbox` - Code execution
- `openclaw skills` - Skill management
- `openclaw memory` - Memory/context management
- `openclaw hooks` - Hook management
- `openclaw status` - System status

### 2.3 Messaging Channels (10+ modules)

| Module        | Purpose                      | Files                                      |
| ------------- | ---------------------------- | ------------------------------------------ |
| **telegram/** | Telegram Bot API integration | `telegram/bot.ts`, `telegram/updates.ts`   |
| **discord/**  | Discord.js integration       | `discord/bot.ts`                           |
| **slack/**    | Slack Bot API integration    | `slack/api.ts`, `slack/events.ts`          |
| **signal/**   | libsignal integration        | `signal/account.ts`, `signal/sockets.ts`   |
| **imessage/** | iMessage (macOS only)        | `imessage/`                                |
| **whatsapp/** | WhatsApp Web (Baileys)       | `whatsapp/web.ts`                          |
| **web/**      | Built-in web provider        | `web/provider.ts`                          |
| **line/**     | LINE messaging               | `line/`                                    |
| **feishu/**   | Feishu/Lark integration      | `feishu/`                                  |
| **channels/** | Shared channel logic         | `channels/dock.ts`, `channels/registry.ts` |

**Extension Channels (33 in /extensions/):**

- msteams, matrix, mattermost, googlechat, tlon, twitch, voice-call, zalo, line, nostr, etc.

### 2.4 Media & Understanding (3 modules)

| Module                   | Purpose                                         | Key Files              |
| ------------------------ | ----------------------------------------------- | ---------------------- |
| **media/**               | Media pipeline (video, audio, image processing) | `media/pipeline.ts`    |
| **media-understanding/** | Vision/image analysis                           | `media-understanding/` |
| **link-understanding/**  | URL/link extraction and analysis                | `link-understanding/`  |

### 2.5 Auto-Reply & Hooks (2 modules)

| Module          | Purpose                               | Key Files           |
| --------------- | ------------------------------------- | ------------------- |
| **auto-reply/** | Automatic reply directives            | `auto-reply/reply/` |
| **hooks/**      | Webhook/hook system for extensibility | `hooks/`            |

### 2.6 Memory & Context (1 module)

| Module      | Purpose                                      | Key Files         |
| ----------- | -------------------------------------------- | ----------------- |
| **memory/** | Context, conversation memory, knowledge base | `memory/store.ts` |

### 2.7 Runtime & Execution (4 modules)

| Module           | Purpose                                 | Key Files                                   |
| ---------------- | --------------------------------------- | ------------------------------------------- |
| **cron/**        | Scheduled jobs, isolated agent delivery | `cron/service.ts`, `cron/isolated-agent.ts` |
| **node-host/**   | Node.js execution host                  | `node-host/runner.ts`                       |
| **browser/**     | Headless browser integration            | `browser/`                                  |
| **canvas-host/** | Canvas rendering host                   | `canvas-host/`                              |

### 2.8 Platform-Specific (2 modules)

| Module     | Purpose                                | Key Files                          |
| ---------- | -------------------------------------- | ---------------------------------- |
| **macos/** | macOS-specific features (menubar, IPC) | `macos/menubar.ts`, `macos/ipc.ts` |
| **tui/**   | Terminal UI (TUI) components           | `tui/`                             |

### 2.9 Utility Modules (6 modules)

| Module         | Purpose                                     | Key Files                                  |
| -------------- | ------------------------------------------- | ------------------------------------------ |
| **utils/**     | Common utilities (string, array, env, etc.) | `utils.ts` (900 LOC)                       |
| **terminal/**  | Terminal output formatting                  | `terminal/palette.ts`, `terminal/table.ts` |
| **routing/**   | Message routing logic                       | `routing/`                                 |
| **providers/** | Model/API providers                         | `providers/`                               |
| **tts/**       | Text-to-speech                              | `tts/`                                     |
| **markdown/**  | Markdown processing                         | `markdown/`                                |

### 2.10 Test & Development (3 modules)

| Module            | Purpose                | Key Files       |
| ----------------- | ---------------------- | --------------- |
| **test-helpers/** | Test utilities         | `test-helpers/` |
| **test-utils/**   | Test fixtures & mocks  | `test-utils/`   |
| **shared/**       | Shared types/constants | `shared/`       |

### 2.11 Plugins & Extensibility (2 modules)

| Module          | Purpose                    | Key Files             |
| --------------- | -------------------------- | --------------------- |
| **plugins/**    | Plugin discovery & loading | `plugins/registry.ts` |
| **plugin-sdk/** | Plugin SDK & types         | `plugin-sdk/index.ts` |

### 2.12 Other Specialized (2 modules)

| Module       | Purpose                           | Key Files  |
| ------------ | --------------------------------- | ---------- |
| **acp/**     | Agent Control Protocol (internal) | `acp/`     |
| **pairing/** | Device pairing logic              | `pairing/` |

---

## Part 3: Documentation Structure

**Location:** `/data/Code/openclaw/docs/`
**Format:** Mintlify (converted to Markdown)
**URL:** https://docs.openclaw.ai/

### Major Doc Sections

| Section        | Purpose                                 | Key Files                                 |
| -------------- | --------------------------------------- | ----------------------------------------- |
| **start/**     | Getting started, installation           | `install/`, `start/`                      |
| **channels/**  | Channel-specific docs                   | `channels/*.md` (Discord, Telegram, etc.) |
| **cli/**       | Command reference                       | `cli/*.md`                                |
| **gateway/**   | Gateway configuration & setup           | `gateway/`                                |
| **providers/** | LLM providers & auth                    | `providers/`                              |
| **tools/**     | Tool/node reference                     | `tools/`                                  |
| **reference/** | API reference, releasing                | `reference/RELEASING.md`, etc.            |
| **platforms/** | Platform-specific (macOS, iOS, Android) | `platforms/mac/`, `platforms/ios/`, etc.  |
| **concepts/**  | High-level concepts                     | `concepts/`                               |
| **hooks/**     | Hook system docs                        | `hooks.md`                                |
| **plugin.md**  | Plugin development                      | `plugin.md`                               |
| **pi.md**      | Pi (agent) documentation                | `pi.md`, `pi-dev.md`                      |
| **zh-CN/**     | Chinese translations (generated)        | `zh-CN/` (611 total docs)                 |

---

## Part 4: Extensions System (33 Plugins)

**Location:** `/data/Code/openclaw/extensions/`

### Categories

**Channels (20):**

- discord, telegram, slack, signal, imessage, whatsapp, msteams, matrix, googlechat, mattermost, line, feishu, tlon, twitch, voice-call, zalo, zalouser, nextcloud-talk, nostr, bluebubbles

**Authentication/Auth (3):**

- google-antigravity-auth, google-gemini-cli-auth, minimax-portal-auth, qwen-portal-auth, copilot-proxy

**Memory/Context (2):**

- memory-core, memory-lancedb

**Utilities (3):**

- llm-task, open-prose, diagnostics-otel

**Structure per Extension:**

```
extensions/<name>/
├── package.json          # Extension deps (plugin-only)
├── src/
├── dist/                 # Compiled output
└── tsconfig.json
```

---

## Part 5: Mobile & Desktop Applications

### iOS App (Swift/SwiftUI)

**Location:** `/data/Code/openclaw/apps/ios/`

```
Sources/
├── Gateway/              # WebSocket gateway communication
├── Chat/                 # Chat UI
├── Camera/              # Camera integration
├── Location/            # Location services
├── Voice/               # Voice/audio
├── Screen/              # Screen management
├── Settings/            # App settings
├── Status/              # Status displays
├── Model/               # Data models
└── RootTabs.swift       # Tab navigation
```

**Version Location:** `Info.plist` (CFBundleShortVersionString/CFBundleVersion)

### Android App (Kotlin)

**Location:** `/data/Code/openclaw/apps/android/`

```
app/
├── src/main/            # Main app source
├── src/test/            # Unit tests
├── build.gradle.kts     # Build config
```

**Version Location:** `app/build.gradle.kts` (versionName/versionCode)

### macOS App (Swift)

**Location:** `/data/Code/openclaw/apps/macos/Sources/`

```
OpenClaw/
├── Resources/           # Storyboards, assets
├── Views/              # SwiftUI views
├── Models/             # Data models
├── Gateway/            # Gateway logic
└── ...

OpenClawMacCLI/         # CLI tool
OpenClawProtocol/       # IPC protocol
OpenClawIPC/           # IPC implementation
OpenClawDiscovery/     # Service discovery
```

**Version Locations:**

- `OpenClaw/Resources/Info.plist` (CFBundleShortVersionString/CFBundleVersion)
- macOS app runs as **menubar app only** (no separate LaunchAgent)

### Shared (iOS + macOS)

**Location:** `/data/Code/openclaw/apps/shared/`

Common code shared between iOS and macOS apps (OpenClawKit framework).

---

## Part 6: Core Packages

### Package: clawdbot

**Location:** `/data/Code/openclaw/packages/clawdbot/`

Primary bot implementation package.

### Package: moltbot

**Location:** `/data/Code/openclaw/packages/moltbot/`

Secondary bot implementation package.

---

## Part 7: Test Architecture

### Test File Organization

- **Colocated pattern:** `src/module/file.ts` → `src/module/file.test.ts`
- **Total test files:** 913 across 51 modules
- **Coverage threshold:** V8 (70% lines/branches/functions/statements)

### Test Types

| Type               | Pattern              | Purpose                                      |
| ------------------ | -------------------- | -------------------------------------------- |
| **Unit Tests**     | `*.test.ts`          | Component-level testing                      |
| **E2E Tests**      | `*.e2e.test.ts`      | End-to-end integration                       |
| **Live Tests**     | `*.live.test.ts`     | Real API/key integration (requires `LIVE=1`) |
| **Coverage Tests** | `*.coverage.test.ts` | Full coverage validation                     |

### Test Commands

```bash
pnpm test                          # Run all tests (vitest)
pnpm test:coverage                 # With V8 coverage report
CLAWDBOT_LIVE_TEST=1 pnpm test:live    # Live tests (OpenClaw only)
LIVE=1 pnpm test:live              # Live tests (all providers)
pnpm test:docker:live-models       # Docker-based live tests
pnpm test:docker:onboard           # Onboarding E2E
```

---

## Part 8: Build & Development

### Build System

**Builder:** tsdown (TypeScript compiler)
**ESM:** Module system is ESM-first
**Entry:** `src/entry.ts` → `dist/index.js`

### Build Command

```bash
pnpm build
# 1. pnpm canvas:a2ui:bundle    (Canvas bundle)
# 2. tsdown                      (Compile TS)
# 3. copy-hook-metadata.ts       (Hook metadata)
# 4. write-build-info.ts         (Build info)
# 5. write-cli-compat.ts         (CLI compatibility)
```

### Development

```bash
pnpm dev                          # Run in dev mode
pnpm dev:gateway                  # Gateway only
pnpm check                        # Type-check + lint + format
pnpm test                         # Run tests
```

### CLI Entry Point

**File:** `src/entry.ts`
**Distribution:** `openclaw.mjs` (wrapper)
**Exports:** `dist/index.js`, `dist/plugin-sdk/index.js`

---

## Part 9: Key Architectural Patterns

### 1. Dependency Injection

Modules use `createDefaultDeps()` pattern for DI:

```typescript
// CLI modules accept deps as function parameter
export async function doSomething(deps: DefaultDeps) {
  // Use deps.config, deps.fs, etc.
}
```

### 2. Plugin Architecture

- Extensions live in `/extensions/` as npm packages
- Plugin SDK at `src/plugin-sdk/`
- Plugins loaded via `PluginRegistry` in `src/plugins/registry.ts`
- Runtime deps use `npm install --omit=dev` in plugin dir
- Plugins avoid `workspace:*` in dependencies; use `devDependencies` or `peerDependencies`

### 3. Channel Architecture

- Shared channel logic in `src/channels/`
- Core channels have dedicated modules (telegram, discord, etc.)
- Extension channels in `/extensions/`
- All channels implement common `Channel` interface
- Registry pattern for channel discovery

### 4. Routing & Dispatching

- `src/routing/` handles message routing
- Command gating via `src/channels/command-gating.ts`
- Channel-specific allowlists in `src/channels/allowlists/`
- Conversation labels for context in `src/channels/conversation-label.ts`

### 5. State Management

- Configuration stored at `~/.openclaw/` (user config)
- Session state in `~/.openclaw/sessions/`
- Agent sessions under `~/.openclaw/agents/<agentId>/sessions/`
- Gateway credentials at `~/.openclaw/credentials/`
- Avoid git stash/checkout (multi-agent safety)

### 6. Hook System

- Hooks at `src/hooks/`
- Hook metadata auto-generated during build
- Extensible via plugins
- Documented in `docs/hooks.md`

### 7. Auto-Reply Directives

- Directive parsing in `src/auto-reply/reply/`
- Queue validation, execution, and directive handling
- Used for automated responses

---

## Part 10: Important Files & Configuration

| File                          | Purpose                             |
| ----------------------------- | ----------------------------------- |
| `package.json`                | Root package definition (v2026.2.3) |
| `tsconfig.json`               | TypeScript configuration            |
| `tsdown.config.ts`            | tsdown compiler config              |
| `oxlint.json`                 | Oxlint rules                        |
| `.swiftformat`                | Swift formatting config             |
| `pnpm-lock.yaml`              | Exact dependency versions           |
| `CHANGELOG.md`                | Release notes                       |
| `README.md`                   | GitHub repo home                    |
| `CLAUDE.md`                   | Project guidelines (this repo)      |
| `.github/labeler.yml`         | GitHub PR label automation          |
| `docs/reference/RELEASING.md` | Release checklist                   |

---

## Part 11: Module Dependency Insights

### Critical Paths

```
CLI (commands/)
  ↓
Agents (agents/)
  ↓
Gateway (gateway/) or Commands (commands/)
  ↓
Channels (telegram, discord, etc.) + Extensions
  ↓
Infrastructure (config, sessions, daemon, etc.)
```

### No Circular Dependencies

- Channels → Shared logic (channels/dock.ts, registry.ts)
- Plugins → Plugin SDK (plugin-sdk/)
- Commands → CLI (cli/)
- Tests → Test utilities (test-utils/, test-helpers/)

---

## Part 12: Documentation i18n Pipeline

**Chinese (zh-CN) translations are auto-generated.**

- Source: English docs in `/docs/`
- Glossary: `/docs/.i18n/glossary.zh-CN.json`
- Translation Memory: `/docs/.i18n/zh-CN.tm.jsonl` (generated)
- Generated Folder: `/docs/zh-CN/` (do not edit)
- Pipeline: `scripts/docs-i18n`

---

## Part 13: Versioning Locations

**Keep in sync across release:**

| Location                                           | Type          | Version Key                                |
| -------------------------------------------------- | ------------- | ------------------------------------------ |
| `package.json`                                     | npm           | `version` field                            |
| `apps/ios/Sources/Info.plist`                      | iOS           | CFBundleShortVersionString/CFBundleVersion |
| `apps/ios/Tests/Info.plist`                        | iOS Tests     | CFBundleShortVersionString/CFBundleVersion |
| `apps/android/app/build.gradle.kts`                | Android       | versionName/versionCode                    |
| `apps/macos/Sources/OpenClaw/Resources/Info.plist` | macOS         | CFBundleShortVersionString/CFBundleVersion |
| `docs/install/updating.md`                         | Docs          | Pinned npm version                         |
| `docs/platforms/mac/release.md`                    | macOS Release | APP_VERSION/APP_BUILD                      |

---

## Part 14: Release Channels

| Channel    | Frequency  | Distribution     | Notes                              |
| ---------- | ---------- | ---------------- | ---------------------------------- |
| **stable** | Periodic   | npm `latest` tag | Tagged releases only (vYYYY.M.D)   |
| **beta**   | Ad-hoc     | npm `beta` tag   | Prerelease tags (vYYYY.M.D-beta.N) |
| **dev**    | Continuous | Git main         | Moving head, no tag                |

**Release Checklist:** Always read `docs/reference/RELEASING.md` and `docs/platforms/mac/release.md` before releasing.

---

## Part 15: Quick Reference

### Key Directories

- **Source:** `/data/Code/openclaw/src/` (51 modules, 2,575 files)
- **Docs:** `/data/Code/openclaw/docs/` (611 .md files)
- **Extensions:** `/data/Code/openclaw/extensions/` (33 plugins)
- **Tests:** Colocated with source (913 test files)
- **Apps:** `/data/Code/openclaw/apps/` (iOS, Android, macOS)

### Key Commands

```bash
pnpm build                    # Full build (canvas, compile, metadata)
pnpm check                    # Type-check, lint, format
pnpm test                     # Run test suite
pnpm dev                      # Dev server
openclaw --help               # CLI help
openclaw doctor               # Diagnostics
openclaw onboard              # Interactive setup
```

### Important Docs

- Getting Started: https://docs.openclaw.ai/start
- Plugin Development: https://docs.openclaw.ai/plugin
- Pi (Agent) System: https://docs.openclaw.ai/pi
- Hooks: https://docs.openclaw.ai/hooks
- Testing: https://docs.openclaw.ai/testing

---

## Statistics Summary

| Metric                  | Count                          |
| ----------------------- | ------------------------------ |
| **Source Modules**      | 51                             |
| **TypeScript Files**    | 2,575                          |
| **Test Files**          | 913 (35% test coverage ratio)  |
| **Documentation Files** | 611                            |
| **Extension Plugins**   | 33                             |
| **Messaging Channels**  | 30+ (10 core + 20+ extensions) |
| **Mobile/Desktop Apps** | 3 (iOS, Android, macOS)        |
| **Core Packages**       | 2 (clawdbot, moltbot)          |
| **CLI Commands**        | 50+                            |

---

**End of Architecture Summary**

Last updated: 2026-02-05
For the latest code structure, see: https://github.com/openclaw/openclaw
