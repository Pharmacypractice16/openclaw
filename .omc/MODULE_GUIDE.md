# OpenClaw Module Reference Guide

**Quick navigation for developers working with OpenClaw codebase.**

---

## Module Directory Tree (51 Modules)

```
src/
├── Infrastructure & Core
│   ├── agents/                    Agent system, auth, sandbox
│   ├── gateway/                   WebSocket RPC gateway
│   ├── infra/                     Shells, guards, events
│   ├── config/                    Configuration management
│   ├── sessions/                  Session persistence
│   ├── daemon/                    Service management
│   ├── process/                   Process execution
│   ├── security/                  Audit, external content
│   ├── logging/                   Structured logging
│   └── types/                     Type definitions
│
├── CLI & Commands
│   ├── cli/                       CLI parsing, routing (100+ LOC per file)
│   └── commands/                  50+ command implementations
│
├── Messaging Channels (10 core)
│   ├── telegram/                  Telegram Bot API
│   ├── discord/                   Discord.js
│   ├── slack/                     Slack Bot API
│   ├── signal/                    libsignal
│   ├── imessage/                  iMessage (macOS)
│   ├── whatsapp/                  WhatsApp Web (Baileys)
│   ├── web/                       Web provider
│   ├── line/                      LINE messaging
│   ├── feishu/                    Feishu/Lark
│   └── channels/                  Shared channel logic
│
├── Extensions & Plugins
│   ├── plugins/                   Plugin discovery & loading
│   └── plugin-sdk/                Plugin SDK & types
│
├── Media & Understanding
│   ├── media/                     Media pipeline
│   ├── media-understanding/       Vision analysis
│   └── link-understanding/        URL analysis
│
├── Hooks & Auto-Reply
│   ├── hooks/                     Hook system
│   └── auto-reply/                Auto-reply directives
│
├── Memory & Context
│   └── memory/                    Context, knowledge base
│
├── Runtime & Execution
│   ├── cron/                      Scheduled jobs
│   ├── node-host/                 Node.js execution
│   ├── browser/                   Headless browser
│   └── canvas-host/               Canvas rendering
│
├── Platform-Specific
│   ├── macos/                     macOS features
│   └── tui/                       Terminal UI
│
├── Utilities & Helpers
│   ├── utils/                     Common utilities
│   ├── terminal/                  Terminal output
│   ├── routing/                   Message routing
│   ├── providers/                 Model providers
│   ├── tts/                       Text-to-speech
│   ├── markdown/                  Markdown processing
│   ├── pairing/                   Device pairing
│   └── acp/                       Agent Control Protocol
│
└── Testing & Development
    ├── test-helpers/              Test utilities
    ├── test-utils/                Test fixtures
    └── shared/                    Shared types
```

---

## Module Purpose Matrix

### By Concern

#### **Authentication & Authorization**

- `agents/auth-profiles/` - Auth profile management
- `commands/auth-choice.ts` - Auth provider selection
- `security/` - Security audit & fixes

#### **Message Flow**

- `channels/` - Channel interface & common logic
- `channels/dock.ts` - Message dock/queue
- `channels/registry.ts` - Channel discovery
- `routing/` - Message routing
- `auto-reply/` - Auto-reply directives

#### **Agent/Model Integration**

- `agents/` - Agent execution & lifecycle
- `agents/sandbox/` - Code execution sandbox
- `providers/` - LLM provider implementations
- `commands/onboard-auth.ts` - Provider setup

#### **State & Configuration**

- `config/` - User config management
- `sessions/` - Session persistence
- `memory/` - Context & knowledge
- `daemon/` - Process state

#### **Extension/Plugin System**

- `plugins/` - Plugin registry & loading
- `plugin-sdk/` - Plugin types & interfaces
- `extensions/` - 33 plugin packages
- `hooks/` - Hook system for plugins

#### **Platform Integration**

- `telegram/`, `discord/`, `slack/`, etc. - Channel implementations
- `imessage/` - macOS-only channel
- `whatsapp/` - Web-based WhatsApp
- `extensions/*` - Additional channels

#### **Media & Understanding**

- `media/` - Media processing pipeline
- `media-understanding/` - Vision/image analysis
- `link-understanding/` - URL extraction

#### **Terminal & UI**

- `cli/` - CLI command structure
- `tui/` - Terminal UI components
- `terminal/` - Terminal output formatting

---

## Module Relationships (Dependency Graph)

### Tier 1: Foundation (No dependencies on other tiers)

```
types/
shared/
test-utils/
test-helpers/
utils/
terminal/
```

### Tier 2: Configuration & State

```
config/
logging/
sessions/
```

### Tier 3: Core Services

```
infra/
security/
process/
daemon/
routing/
```

### Tier 4: Runtime & Execution

```
browser/
canvas-host/
node-host/
cron/
gateway/
```

### Tier 5: Messaging Infrastructure

```
channels/                 (Core channel interface)
auto-reply/
hooks/
```

### Tier 6: Channel Implementations

```
telegram/
discord/
slack/
signal/
imessage/
whatsapp/
web/
line/
feishu/
extensions/              (30+ additional channels)
```

### Tier 7: Features & Business Logic

```
agents/
plugins/
plugin-sdk/
memory/
providers/
media/
media-understanding/
link-understanding/
pairing/
acp/
```

### Tier 8: Platform-Specific

```
macos/
apps/                   (iOS, Android, macOS)
```

### Tier 9: User Interface

```
cli/
tui/
```

### Tier 10: Commands (Top-level)

```
commands/
```

---

## Finding Code: Quick Lookup

### "I need to work on..."

| Task                      | Go to                                               | Key Files                                    |
| ------------------------- | --------------------------------------------------- | -------------------------------------------- |
| **Telegram bot**          | `src/telegram/`                                     | `bot.ts`, `updates.ts`, `account.ts`         |
| **Discord integration**   | `src/discord/`                                      | `bot.ts`, `listeners.ts`                     |
| **Channel configuration** | `src/channels/`                                     | `channel-config.ts`, `registry.ts`           |
| **Message routing**       | `src/routing/`                                      | `routing/*.ts`                               |
| **Agent execution**       | `src/agents/`                                       | `apply-patch.ts`, `agent-scope.ts`           |
| **Gateway**               | `src/gateway/`                                      | `gateway/server.ts`, `gateway/rpc.ts`        |
| **CLI commands**          | `src/commands/`                                     | `commands/<command>.ts`                      |
| **Plugin system**         | `src/plugins/` + `src/plugin-sdk/`                  | `plugins/registry.ts`, `plugin-sdk/index.ts` |
| **Authentication**        | `src/agents/auth-profiles/` + `src/commands/auth-*` | `auth-health.ts`, `auth-choice.ts`           |
| **Hooks**                 | `src/hooks/`                                        | `hooks/*.ts`                                 |
| **Memory/Context**        | `src/memory/`                                       | `memory/*.ts`                                |
| **Media processing**      | `src/media/`                                        | `media/pipeline.ts`                          |
| **Terminal output**       | `src/terminal/`                                     | `terminal/palette.ts`, `terminal/table.ts`   |
| **Configuration**         | `src/config/`                                       | `config/store.ts`, `config/user-config.ts`   |
| **Testing**               | Colocated with source                               | `src/module/file.test.ts`                    |
| **macOS app**             | `apps/macos/Sources/`                               | `OpenClaw/*.swift`                           |
| **iOS app**               | `apps/ios/Sources/`                                 | Swift files in folders                       |
| **Android app**           | `apps/android/`                                     | Kotlin files in app/                         |
| **Documentation**         | `docs/`                                             | Organized by topic                           |
| **Scripts**               | `scripts/`                                          | Build, deployment automation                 |

---

## Code Search Patterns

### Find all test files

```bash
find src -name "*.test.ts" | head -20
```

### Find all channel implementations

```bash
ls -d src/*/        # Check for telegram/, discord/, etc.
ls -d extensions/   # Check for channel extensions
```

### Find where a module is used

```bash
grep -r "from.*src/agents/" src --include="*.ts"  # Find imports
```

### Find all command implementations

```bash
ls src/commands/*.ts | grep -v test | wc -l  # Count commands
```

### Check extension structure

```bash
ls extensions/<name>/src/  # See extension source
cat extensions/<name>/package.json  # Check extension dependencies
```

---

## File Organization Patterns

### CLI Module Pattern

```typescript
// src/cli/some-command-cli.ts
export async function registerSomeCommand(program: Program, deps: DefaultDeps) {
  program
    .command("some-command")
    .description("...")
    .action(async (options) => {
      // Implementation
    });
}
```

### Command Module Pattern

```typescript
// src/commands/some-command.ts
export async function doSomething(deps: DefaultDeps, args: Args) {
  // Implementation using deps.config, deps.logger, etc.
}
```

### Channel Module Pattern

```typescript
// src/telegram/bot.ts
export class TelegramChannel implements Channel {
  async send(target, message) { ... }
  async receive(update) { ... }
}
```

### Test Pattern

```typescript
// src/module/file.test.ts
import { describe, it, expect } from "vitest";

describe("file", () => {
  it("should do X", () => {
    expect(result).toBe(expected);
  });
});
```

---

## Critical Modules to Understand

### If you're building features:

1. **agents/** - How execution works
2. **channels/** - Message interface
3. **commands/** - CLI entry points
4. **hooks/** - Extensibility

### If you're debugging:

1. **logging/** - Structured logs
2. **config/** - Configuration state
3. **gateway/** - RPC communication
4. **infra/** - Runtime environment

### If you're extending:

1. **plugin-sdk/** - Plugin types
2. **plugins/** - Plugin loading
3. **extensions/** - Example plugins
4. **channels/plugins/** - Channel plugins

### If you're maintaining:

1. **security/** - Audit & fixes
2. **daemon/** - Service management
3. **sessions/** - State persistence
4. **cron/** - Scheduled jobs

---

## Configuration Locations

| Config Type        | Location                            | Purpose              |
| ------------------ | ----------------------------------- | -------------------- |
| **User Config**    | `~/.openclaw/`                      | User settings        |
| **Gateway**        | `~/.openclaw/config.json`           | Gateway settings     |
| **Credentials**    | `~/.openclaw/credentials/`          | API keys             |
| **Sessions**       | `~/.openclaw/sessions/`             | Session state        |
| **Agent Sessions** | `~/.openclaw/agents/<id>/sessions/` | Per-agent state      |
| **Source Config**  | `src/config/*.ts`                   | TypeScript types     |
| **CLI Config**     | `src/cli/`                          | CLI argument parsing |

---

## Testing Quick Reference

### Run all tests

```bash
pnpm test
```

### Run specific module tests

```bash
pnpm test src/telegram    # Run telegram tests
pnpm test src/commands/agent.test.ts  # Run specific test
```

### Run with coverage

```bash
pnpm test:coverage
```

### Run live tests (real APIs)

```bash
LIVE=1 pnpm test:live
CLAWDBOT_LIVE_TEST=1 pnpm test:live
```

### Run Docker tests

```bash
pnpm test:docker:live-models
pnpm test:docker:onboard
```

---

## Version & Release Files

**Always update these together for a release:**

1. `package.json` - npm version
2. `apps/ios/Sources/Info.plist` - iOS version
3. `apps/android/app/build.gradle.kts` - Android version
4. `apps/macos/Sources/OpenClaw/Resources/Info.plist` - macOS version
5. `docs/install/updating.md` - Docs version
6. `docs/platforms/mac/release.md` - Release notes

---

## Common Tasks

### Add a new CLI command

1. Create `src/commands/my-command.ts`
2. Export handler function
3. Register in `src/cli/program/*.ts`
4. Add tests in `src/commands/my-command.test.ts`

### Add a new channel

1. Create `src/new-channel/` module
2. Implement `Channel` interface
3. Register in `src/channels/registry.ts`
4. Add to `src/channels/plugins/` if plugin

### Add a new plugin

1. Create `extensions/my-plugin/`
2. Implement plugin interface
3. Register with `PluginRegistry`
4. Add docs in `docs/plugins/`

### Fix a bug

1. Find failing test or create reproduction
2. Locate relevant module
3. Fix code
4. Run `pnpm test` to verify
5. Commit with scope (e.g., "telegram: fix message parsing")

### Add documentation

1. Create `docs/section/topic.md`
2. Use root-relative links: `[Link](/page)`
3. No em dashes or apostrophes in headings
4. Run `docs:build` to validate
5. Non-personal, placeholder values in examples

---

## Key Files Reference

| File                  | Purpose                         |
| --------------------- | ------------------------------- |
| `package.json`        | Project metadata, scripts, deps |
| `tsconfig.json`       | TypeScript configuration        |
| `tsdown.config.ts`    | Compiler configuration          |
| `src/entry.ts`        | Main CLI entry point            |
| `src/index.ts`        | Library export                  |
| `src/cli/program/`    | CLI structure                   |
| `src/types/`          | Global type definitions         |
| `src/utils.ts`        | Common utilities (900 LOC)      |
| `docs/index.md`       | Docs homepage                   |
| `CHANGELOG.md`        | Release notes                   |
| `CLAUDE.md`           | Project guidelines              |
| `.github/labeler.yml` | PR label automation             |

---

## Module Size Reference

| Module        | Est. LOC | Files | Purpose                 |
| ------------- | -------- | ----- | ----------------------- |
| **cli/**      | 20,000+  | 80+   | CLI & command routing   |
| **commands/** | 40,000+  | 100+  | Command implementations |
| **agents/**   | 15,000+  | 30+   | Agent system            |
| **channels/** | 10,000+  | 30+   | Shared channel logic    |
| **telegram/** | 8,000+   | 15+   | Telegram bot            |
| **discord/**  | 5,000+   | 10+   | Discord bot             |
| **gateway/**  | 8,000+   | 10+   | WebSocket gateway       |
| **config/**   | 3,000+   | 8+    | Configuration           |
| **utils/**    | 900      | 1     | Common utilities        |
| **terminal/** | 2,000+   | 5+    | Terminal output         |

---

## Recommended Reading Order (New Contributors)

1. **ARCHITECTURE_SUMMARY.md** (this file gives overview)
2. **src/index.ts** - Main exports
3. **src/entry.ts** - CLI entry
4. **src/cli/program/index.ts** - Command structure
5. **src/commands/agent.ts** - Example command
6. **src/channels/registry.ts** - Channel loading
7. **docs/start/** - User-facing docs
8. **docs/plugin.md** - Extension model

---

**Last Updated:** 2026-02-05
**For latest updates, see:** https://github.com/openclaw/openclaw
