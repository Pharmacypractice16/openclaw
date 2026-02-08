# OpenClaw Visual Architecture Diagrams

**Visual representations of OpenClaw's architecture and data flows.**

---

## 1. High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         OpenClaw System                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐      │
│  │   CLI Layer      │  │   Web UI         │  │   Mobile Apps    │      │
│  │  (src/cli/)      │  │  (src/web/)      │  │  (apps/ios/,     │      │
│  │                  │  │                  │  │   apps/android/) │      │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘      │
│           │                      │                      │                │
│           └──────────────────────┼──────────────────────┘                │
│                                  ↓                                       │
│                    ┌──────────────────────────┐                         │
│                    │   Command Router         │                         │
│                    │  (src/commands/)         │                         │
│                    └────────────┬─────────────┘                         │
│                                 ↓                                        │
│        ┌────────────────────────────────────────────────┐               │
│        │           Agent System                         │               │
│        │      (src/agents/)                             │               │
│        │  ┌─────────────────────────────────────┐      │               │
│        │  │ Auth Profiles, Sandbox, Execution  │      │               │
│        │  └─────────────────────────────────────┘      │               │
│        └────────────────┬─────────────────────────────┘               │
│                         ↓                                              │
│        ┌────────────────────────────────────────────────┐              │
│        │      Gateway (WebSocket RPC)                   │              │
│        │      (src/gateway/)                            │              │
│        │  ┌─────────────────────────────────────┐      │              │
│        │  │ RPC Server, State Management        │      │              │
│        │  └─────────────────────────────────────┘      │              │
│        └────────────────┬─────────────────────────────┘              │
│                         ↓                                             │
│        ┌────────────────────────────────────────────────┐             │
│        │    Message Routing & Channels                  │             │
│        │    (src/routing/, src/channels/)               │             │
│        │  ┌─────────────────────────────────────┐      │             │
│        │  │ Channel Registry, Dock, Routing     │      │             │
│        │  └─────────────────────────────────────┘      │             │
│        └────────────────┬─────────────────────────────┘             │
│                         ↓                                            │
│     ┌──────────────────────────────────────────────┐                │
│     │   Channel Implementations (30+)              │                │
│     ├──────────────────────────────────────────────┤                │
│     │ Core (10):  Telegram, Discord, Slack,        │                │
│     │  Signal, iMessage, WhatsApp, Web, LINE,      │                │
│     │  Feishu                                       │                │
│     │                                               │                │
│     │ Extensions (20+): msteams, matrix,            │                │
│     │  mattermost, googlechat, twitch, voice-call,  │                │
│     │  zalo, nostr, etc.                           │                │
│     └──────────────────────────────────────────────┘                │
│                         ↓                                            │
│     ┌──────────────────────────────────────────────┐                │
│     │    External Messaging Platforms              │                │
│     │   (Telegram, Discord, Slack, etc.)           │                │
│     └──────────────────────────────────────────────┘                │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Message Flow Architecture

```
External Platform (Telegram, Discord, etc.)
        ↓
   Channel Module
   (src/telegram/, src/discord/, etc.)
        ↓
   Channel.receive(update)
        ↓
   Message Dock
   (src/channels/dock.ts)
   ├─ Message Validation
   ├─ Deduplication
   └─ Ordering
        ↓
   Routing Decision
   (src/routing/)
   ├─ Allowlist Check
   ├─ Command Gate
   └─ Channel-specific Rules
        ↓
   Command/Agent Processing
   ├─ Route to Handler
   ├─ Execute Instruction
   └─ Generate Response
        ↓
   Response Formatting
   (Message formatting)
        ↓
   Channel.send(target, message)
        ↓
External Platform
```

---

## 3. Module Dependency Tiers

```
Tier 1 (Foundation - No dependencies)
├─ types/
├─ shared/
├─ test-utils/
├─ test-helpers/
├─ utils/
├─ terminal/
└─ logging/

Tier 2 (Configuration & State)
├─ config/
├─ sessions/
└─ (builds on Tier 1)

Tier 3 (Core Services)
├─ infra/
├─ security/
├─ process/
├─ daemon/
└─ routing/
(builds on Tier 1-2)

Tier 4 (Runtime & Execution)
├─ browser/
├─ canvas-host/
├─ node-host/
├─ cron/
└─ gateway/
(builds on Tier 1-3)

Tier 5 (Messaging Infrastructure)
├─ channels/
├─ auto-reply/
└─ hooks/
(builds on Tier 1-4)

Tier 6 (Channel Implementations)
├─ telegram/, discord/, slack/
├─ signal/, imessage/, whatsapp/
├─ web/, line/, feishu/
└─ extensions/*
(builds on Tier 1-5)

Tier 7 (Features & Business Logic)
├─ agents/
├─ plugins/
├─ plugin-sdk/
├─ memory/
├─ providers/
└─ media/
(builds on Tier 1-6)

Tier 8 (Platform-Specific)
├─ macos/
└─ apps/
(builds on Tier 1-7)

Tier 9 (UI Layers)
├─ cli/
└─ tui/
(builds on Tier 1-8)

Tier 10 (Top-Level Commands)
└─ commands/
(builds on ALL)
```

---

## 4. Extension System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   Plugin Registry                            │
│              (src/plugins/registry.ts)                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│   ┌─────────────────────────────────────────────────────┐  │
│   │  Plugin Discovery                                   │  │
│   ├─────────────────────────────────────────────────────┤  │
│   │  1. Scan extensions/ directory                      │  │
│   │  2. Load package.json metadata                      │  │
│   │  3. Validate plugin signatures                      │  │
│   │  4. Order by dependencies                           │  │
│   └──────────────────┬──────────────────────────────────┘  │
│                      ↓                                       │
│   ┌─────────────────────────────────────────────────────┐  │
│   │  Plugin Initialization                              │  │
│   ├─────────────────────────────────────────────────────┤  │
│   │  1. Load dist/index.js                              │  │
│   │  2. Create plugin instance                          │  │
│   │  3. Call initialize()                               │  │
│   │  4. Register with system                            │  │
│   └──────────────────┬──────────────────────────────────┘  │
│                      ↓                                       │
│   ┌─────────────────────────────────────────────────────┐  │
│   │  Plugin Types                                       │  │
│   ├──────────────────────────────────────────────────────┤  │
│   │  • Channels (20+)        - Messaging platforms      │  │
│   │  • Auth Providers (3)    - LLM/API auth            │  │
│   │  • Memory Backends (2)   - Context storage         │  │
│   │  • Tools (N)             - Agent capabilities      │  │
│   │  • Utilities (3+)        - Diagnostic, logging    │  │
│   └─────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘

Extension Package Structure:
┌─────────────────────────────┐
│  extensions/my-plugin/      │
├─────────────────────────────┤
│  package.json               │
│  ├─ dependencies            │ (NOT workspace:*)
│  ├─ devDependencies         │ (includes openclaw)
│  └─ peerDependencies        │
│                             │
│  src/                       │
│  ├─ index.ts               │ (definePlugin)
│  ├─ plugin.ts              │ (Plugin class)
│  ├─ channel.ts             │ (if Channel)
│  ├─ types.ts               │
│  └─ ...                    │
│                             │
│  dist/                      │ (compiled output)
│  ├─ index.js               │
│  └─ ...                    │
│                             │
│  tsconfig.json             │
│  README.md                 │
└─────────────────────────────┘
```

---

## 5. Channel Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                    Channel System                              │
├───────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Shared Channel Infrastructure                          │  │
│  │  (src/channels/)                                        │  │
│  ├─────────────────────────────────────────────────────────┤  │
│  │                                                          │  │
│  │  channel-config.ts      Configuration types             │  │
│  │  registry.ts            Channel discovery               │  │
│  │  dock.ts                Message queue/buffer            │  │
│  │  ack-reactions.ts       Acknowledgment markers          │  │
│  │  mention-gating.ts      Mention filtering               │  │
│  │  command-gating.ts      Command access control          │  │
│  │  conversation-label.ts  Context labeling                │  │
│  │  typing.ts              Typing indicators               │  │
│  │  sender-identity.ts     Sender normalization            │  │
│  │  reply-prefix.ts        Response prefix override        │  │
│  │                                                          │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 ↓                                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Core Channels (10)                                     │  │
│  ├─────────────────────────────────────────────────────────┤  │
│  │                                                          │  │
│  │  src/telegram/          Telegram Bot API                │  │
│  │  src/discord/           Discord.js                      │  │
│  │  src/slack/             Slack Bot API                   │  │
│  │  src/signal/            libsignal                       │  │
│  │  src/imessage/          iMessage (macOS)                │  │
│  │  src/whatsapp/          WhatsApp Web (Baileys)          │  │
│  │  src/web/               Built-in HTTP                   │  │
│  │  src/line/              LINE messaging                  │  │
│  │  src/feishu/            Feishu/Lark                     │  │
│  │                                                          │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 ↓                                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Extension Channels (20+)                               │  │
│  ├─────────────────────────────────────────────────────────┤  │
│  │                                                          │  │
│  │  extensions/msteams/    Microsoft Teams                 │  │
│  │  extensions/matrix/     Matrix/Riot                     │  │
│  │  extensions/mattermost/ Mattermost                      │  │
│  │  extensions/googlechat/ Google Chat                     │  │
│  │  extensions/tlon/       Tlon/Urbit                      │  │
│  │  extensions/twitch/     Twitch                          │  │
│  │  extensions/voice-call/ Voice calling                   │  │
│  │  extensions/zalo/       Zalo                            │  │
│  │  + 12 more...                                           │  │
│  │                                                          │  │
│  └──────────────┬───────────────────────────────────────────┘  │
│                 ↓                                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  External Platforms                                     │  │
│  │  (Telegram, Discord, Slack, Signal, etc.)              │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                 │
└───────────────────────────────────────────────────────────────┘

Channel Implementation Pattern:
┌──────────────────────────────────┐
│  src/telegram/                   │
├──────────────────────────────────┤
│  bot.ts                          │
│  ├─ TelegramChannel class        │
│  ├─ Connection logic             │
│  └─ Message handling             │
│                                  │
│  updates.ts                      │
│  └─ Incoming update processor    │
│                                  │
│  account.ts                      │
│  └─ Account/group management     │
│                                  │
│  listeners.ts                    │
│  └─ Event subscriptions          │
│                                  │
│  types.ts, formatters.ts, etc.  │
│  └─ Helpers & utilities          │
│                                  │
│  *.test.ts                       │
│  └─ Unit & E2E tests            │
└──────────────────────────────────┘
```

---

## 6. Configuration & State Management

```
┌──────────────────────────────────────────────────────────┐
│              Configuration & State Hierarchy              │
├──────────────────────────────────────────────────────────┤
│                                                            │
│  ~/.openclaw/                  (User State Root)          │
│  ├─ config.json                User configuration         │
│  ├─ credentials/                API credentials          │
│  │  ├─ telegram.json           Telegram auth             │
│  │  ├─ discord.json            Discord auth              │
│  │  └─ ...                                               │
│  │                                                        │
│  ├─ sessions/                  Session persistence       │
│  │  └─ <sessionId>/                                      │
│  │     ├─ state.json           Session state             │
│  │     └─ ...                                             │
│  │                                                        │
│  └─ agents/                    Agent state               │
│     └─ <agentId>/              Per-agent directory       │
│        ├─ sessions/            Agent sessions            │
│        │  └─ *.jsonl           Session logs              │
│        └─ ...                                             │
│                                                            │
├──────────────────────────────────────────────────────────┤
│                    Source Configuration                    │
├──────────────────────────────────────────────────────────┤
│                                                            │
│  src/config/                   Configuration types       │
│  ├─ store.ts                   Config store              │
│  ├─ user-config.ts             User config types         │
│  └─ ...                                                   │
│                                                            │
│  src/channels/channel-config.ts  Channel config types    │
│                                                            │
│  src/agents/auth-profiles/      Auth config types       │
│                                                            │
└──────────────────────────────────────────────────────────┘

Configuration Flow:
User Input / Config File
        ↓
src/config/store.ts (Config Store)
        ↓
Parsed Configuration
        ↓
Module-Specific Config
├─ src/channels/channel-config.ts
├─ src/agents/auth-profiles/
└─ src/gateway/
        ↓
Runtime State (~/.openclaw/)
```

---

## 7. CLI Command Structure

```
openclaw
│
├─ agent                    (commands/agent.ts)
│  ├─ send
│  ├─ list
│  └─ ...
│
├─ channels                 (commands/channels.ts)
│  ├─ status
│  ├─ configure
│  └─ ...
│
├─ gateway                  (src/cli/gateway-cli.ts)
│  ├─ run
│  ├─ configure
│  └─ ...
│
├─ doctor                   (commands/doctor.ts)
│  ├─ (diagnostics & fixes)
│
├─ onboard                  (commands/onboard.ts)
│  ├─ (interactive setup)
│
├─ sandbox                  (src/cli/sandbox-cli.ts)
│  ├─ (code execution)
│
├─ skills                   (src/cli/skills-cli.ts)
│  ├─ (skill management)
│
├─ memory                   (src/cli/memory-cli.ts)
│  ├─ (context management)
│
├─ status                   (commands/status.ts)
│  ├─ (system status)
│
├─ config                   (src/cli/config-cli.ts)
│  ├─ (configuration)
│
├─ health                   (commands/health.ts)
│  ├─ (health check)
│
├─ hooks                    (src/cli/hooks-cli.ts)
│  ├─ (webhook management)
│
└─ ... (50+ total commands)

CLI Architecture:
┌─────────────────────────────────┐
│  src/cli/run-main.ts            │
│  ├─ Main entry point            │
│  └─ Route to commands           │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│  src/cli/program/               │
│  ├─ Command registration        │
│  ├─ Argument parsing            │
│  └─ Route dispatch              │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│  src/commands/<command>.ts       │
│  ├─ Command implementation      │
│  └─ Handler logic               │
└─────────────────────────────────┘
```

---

## 8. Test Architecture

```
Source File Structure:
src/
├─ module/
│  ├─ file.ts              (Implementation)
│  ├─ file.test.ts         (Unit tests)
│  └─ file.e2e.test.ts     (E2E tests, optional)
│
└─ test-utils/             (Shared test utilities)
   ├─ mock-channel.ts      (Mock implementations)
   └─ fixtures.ts          (Test data)

Test Execution:
┌──────────────────────────────────────┐
│  pnpm test                           │
│  (vitest + V8 coverage)              │
├──────────────────────────────────────┤
│  Runs all *.test.ts files            │
│  Coverage: 70% lines/branches        │
│  Output: coverage/                   │
└──────────────────────────────────────┘

Test Types:
┌──────────────────────────────────────┐
│  Unit Tests                          │
│  *.test.ts                           │
│  └─ Single module/function testing   │
├──────────────────────────────────────┤
│  Integration Tests                   │
│  *.integration.test.ts               │
│  └─ Multiple modules interaction     │
├──────────────────────────────────────┤
│  E2E Tests                           │
│  *.e2e.test.ts                       │
│  └─ Full system end-to-end           │
├──────────────────────────────────────┤
│  Live Tests                          │
│  *.live.test.ts                      │
│  └─ Real API integration (LIVE=1)    │
├──────────────────────────────────────┤
│  Coverage Tests                      │
│  *.coverage.test.ts                  │
│  └─ Full coverage validation         │
└──────────────────────────────────────┘
```

---

## 9. Build Pipeline

```
Source Code (TypeScript + Assets)
        ↓
┌─────────────────────────────────────┐
│  pnpm build                         │
├─────────────────────────────────────┤
│  1. Bundle Canvas                   │
│     pnpm canvas:a2ui:bundle        │
│     └─ src/canvas-host/a2ui/      │
│        └─ .bundle.hash             │
│                                    │
│  2. Compile TypeScript             │
│     tsdown                         │
│     ├─ src/ → dist/                │
│     └─ src/plugin-sdk/ → dist/... │
│                                    │
│  3. Copy Hook Metadata             │
│     copy-hook-metadata.ts         │
│     └─ hooks.json                 │
│                                    │
│  4. Write Build Info               │
│     write-build-info.ts           │
│     └─ build-info.json            │
│                                    │
│  5. CLI Compatibility              │
│     write-cli-compat.ts           │
│     └─ cli-compat.json            │
└──────────────┬──────────────────────┘
               ↓
Distribution Artifacts:
dist/
├─ index.js                (Main library)
├─ plugin-sdk/index.js     (Plugin API)
├─ (compiled .ts files)
└─ (assets, metadata)

Build Output:
├─ dist/                   (Built library)
├─ openclaw.mjs            (CLI wrapper)
└─ (ready for npm publish)
```

---

## 10. Application Stack (iOS, Android, macOS)

```
┌────────────────────────────────────────────────────┐
│          Mobile & Desktop Applications              │
├────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────┐  ┌─────────────────────┐ │
│  │   iOS App (Swift)   │  │  Android (Kotlin)   │ │
│  │  (apps/ios/)        │  │  (apps/android/)    │ │
│  ├─────────────────────┤  ├─────────────────────┤ │
│  │ • SwiftUI views     │  │ • Activity screens  │ │
│  │ • Gateway comms     │  │ • Service binding   │ │
│  │ • Camera/Location   │  │ • Notifications     │ │
│  │ • Voice/Audio       │  │ • Media handling    │ │
│  │ • Chat UI           │  │ • Chat UI           │ │
│  │                     │  │                     │ │
│  │ Frameworks:         │  │ Dependencies:       │ │
│  │ • WebSocket libs    │  │ • Android SDK       │ │
│  │ • System frameworks │  │ • Gradle build      │ │
│  └─────────────────────┘  └─────────────────────┘ │
│           ↑                         ↑              │
│           └──────────────┬──────────┘              │
│                          ↓                         │
│            ┌──────────────────────────┐            │
│            │  Shared OpenClawKit      │            │
│            │  (apps/shared/)          │            │
│            └──────────────────────────┘            │
│                          ↑                         │
│           ┌──────────────┴──────────────┐          │
│           │                             │          │
│  ┌────────────────────────┐  ┌──────────────────┐ │
│  │   macOS App (Swift)    │  │ OpenClaw Gateway │ │
│  │  (apps/macos/)         │  │ (Daemon/CLI)     │ │
│  ├────────────────────────┤  ├──────────────────┤ │
│  │ • Menubar app          │  │ • WebSocket RPC  │ │
│  │ • IPC (OpenClawIPC)    │  │ • Message routing│ │
│  │ • SwiftUI views        │  │ • Agent control  │ │
│  │ • Status monitor       │  │ • Channel mgmt   │ │
│  │ • System integration   │  │                  │ │
│  └────────────────────────┘  └──────────────────┘ │
│                                                     │
└────────────────────────────────────────────────────┘

Version Locations (Keep in Sync):
├─ package.json                          (npm)
├─ apps/ios/Sources/Info.plist           (iOS)
├─ apps/ios/Tests/Info.plist             (iOS tests)
├─ apps/android/app/build.gradle.kts     (Android)
├─ apps/macos/Sources/OpenClaw/Resources/Info.plist (macOS)
├─ docs/install/updating.md              (Docs)
└─ docs/platforms/mac/release.md         (Release notes)
```

---

## 11. Data Flow: Message from Channel to Response

```
1. INCOMING MESSAGE
   External Platform (Telegram/Discord/etc.)
   │
   └─ WebSocket/Poll/Webhook
      │
      └─ Channel Module (telegram/discord/etc.)
         │
         └─ Message Object

2. MESSAGE DOCK PROCESSING
   Message Dock (src/channels/dock.ts)
   ├─ Validation
   ├─ Deduplication
   ├─ Ordering
   └─ Acknowledgment

3. ROUTING & GATING
   Routing System (src/routing/)
   ├─ Allowlist Check
   │  └─ Is sender allowed?
   │
   ├─ Mention Gate
   │  └─ Is mention allowed?
   │
   ├─ Command Gate
   │  └─ Is command allowed on this channel?
   │
   └─ Conversation Label
      └─ 1:1, group, thread, etc.?

4. COMMAND/AGENT PROCESSING
   Commands (src/commands/)
   │
   ├─ Agent Execution (src/agents/)
   │  ├─ Auth Profile Selection
   │  ├─ Sandbox Setup
   │  └─ Execution
   │
   └─ Response Generation

5. MESSAGE FORMATTING
   Channel-Specific Formatter
   ├─ Reply Prefix (responsePrefix)
   ├─ Media Handling
   ├─ Mention Translation
   └─ Platform-Specific Format

6. OUTGOING DELIVERY
   Channel.send(target, message)
   │
   └─ External Platform
      └─ Telegram/Discord/Slack/etc.

7. ACKNOWLEDGMENT
   ACK Reactions (src/channels/ack-reactions.ts)
   ├─ Emoji reaction (if supported)
   ├─ Status update
   └─ Logging
```

---

## 12. Module Interaction Patterns

```
Typical Feature Implementation Flow:

User Request via CLI
        ↓
src/cli/program/
   (Route to command handler)
        ↓
src/commands/<command>.ts
   (Validate input, prepare state)
        ↓
src/agents/ OR src/<module>/
   (Core logic)
        ↓
Dependency: src/config/
   (Get configuration)
        ↓
Dependency: src/logging/
   (Log actions)
        ↓
Dependency: src/sessions/ or src/daemon/
   (Manage state/services)
        ↓
External Service or Response
   (Send/receive data)
        ↓
Format Output
        ↓
Display to User
```

---

## 13. Release & Deployment

```
Source Code (main branch)
        ↓
Run Tests & Checks:
├─ pnpm test
├─ pnpm check (type-check, lint, format)
└─ pnpm build
        ↓
Version Management:
├─ Update package.json (version)
├─ Update apps/*/Info.plist, build.gradle.kts
├─ Update docs/install/updating.md
└─ Add CHANGELOG.md entry
        ↓
Git Operations:
├─ Create/commit version changes
├─ Create tag (vYYYY.M.D)
└─ git push origin main --tags
        ↓
npm Publish:
├─ npm publish --access public
└─ npm dist-tag add openclaw@VERSION latest
        ↓
Release Distribution:
├─ npm registry (npm dist-tag `latest`)
├─ GitHub releases
├─ Mac app signing/notarization
└─ macOS App Store (if applicable)
```

---

**Last Updated:** 2026-02-05
**For detailed information, see:**

- ARCHITECTURE_SUMMARY.md
- MODULE_GUIDE.md
- CHANNEL_AND_PLUGIN_GUIDE.md
