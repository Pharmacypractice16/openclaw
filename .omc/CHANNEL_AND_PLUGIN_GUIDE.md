# OpenClaw Channel & Plugin Architecture Guide

**Reference for understanding and extending channels and plugins.**

---

## Part 1: Messaging Channel Architecture

### Overview

OpenClaw supports **30+ messaging channels** across:

- **10 core channels** (built-in modules in `src/`)
- **20+ extension channels** (plugin packages in `extensions/`)

All channels implement a common interface and are discovered via the registry system.

---

## Part 2: Core Channels (Built-in)

### Channel Modules in src/

```
src/
├── telegram/          Telegram Bot API
├── discord/           Discord.js integration
├── slack/             Slack Bot API
├── signal/            libsignal (Signal Protocol)
├── imessage/          iMessage (macOS only)
├── whatsapp/          WhatsApp Web (Baileys)
├── web/               Built-in web provider
├── line/              LINE messaging
├── feishu/            Feishu/Lark (ByteDance)
└── channels/          Shared channel infrastructure
```

### Channel Interface (Shared)

**Location:** `src/channels/` (core infrastructure)

**Key Files:**

- `channel-config.ts` - Configuration types
- `registry.ts` - Channel discovery & registration
- `dock.ts` - Message queue/dock system
- `ack-reactions.ts` - Acknowledgment handling
- `mention-gating.ts` - Mention filtering
- `command-gating.ts` - Command access control
- `conversation-label.ts` - Conversation labeling
- `typing.ts` - Typing indicators
- `sender-identity.ts` - Sender identification
- `reply-prefix.ts` - Per-channel reply prefix override

### Typical Core Channel Structure

Each core channel (e.g., `src/telegram/`) follows this pattern:

```
src/telegram/
├── bot.ts                    Main bot class/instance
├── updates.ts                Incoming message handler
├── account.ts                Account management
├── listeners.ts              Event listeners
├── formatters.ts             Message formatting
├── handlers.ts               Command/message handlers
├── media.ts                  Media handling
├── state.ts                  Internal state
└── types.ts                  Channel-specific types
```

### Core Channel Implementation Details

#### Telegram (`src/telegram/`)

- **Library:** Telegraf (Telegram Bot API)
- **Auth:** API token from `TELEGRAM_BOT_TOKEN`
- **Key Files:**
  - `bot.ts` - Main bot instance
  - `updates.ts` - Incoming updates processor
  - `account.ts` - Account/group management
  - `listeners.ts` - Event subscriptions
- **Features:** Multiple accounts, group management, media support
- **Tests:** `src/telegram/*.test.ts`

#### Discord (`src/discord/`)

- **Library:** discord.js
- **Auth:** Bot token
- **Key Files:**
  - `bot.ts` - Bot client
  - `listeners.ts` - Event handlers
- **Features:** Server/channel routing, thread support
- **Tests:** `src/discord/*.test.ts`

#### Slack (`src/slack/`)

- **Library:** @slack/bolt
- **Auth:** Bot token + signing secret
- **Key Files:**
  - `api.ts` - API wrapper
  - `events.ts` - Event handler
- **Features:** Thread support, app mentions
- **Tests:** `src/slack/*.test.ts`

#### Signal (`src/signal/`)

- **Library:** libsignal-client (native)
- **Auth:** Phone number + account
- **Key Files:**
  - `account.ts` - Account management
  - `sockets.ts` - WebSocket connection
  - `messages.ts` - Message handling
- **Features:** End-to-end encryption, contact list
- **Tests:** `src/signal/*.test.ts`
- **Platform:** Cross-platform (compiled native bindings)

#### iMessage (`src/imessage/`)

- **Library:** Native macOS frameworks
- **Auth:** macOS user (system integration)
- **Key Files:**
  - `account.ts` - iMessage account
  - `messages.ts` - Message handler
- **Platform:** macOS only
- **Features:** Contacts, group chats

#### WhatsApp Web (`src/whatsapp/`)

- **Library:** Baileys (WhatsApp Web scraper)
- **Auth:** QR code or saved credentials
- **Key Files:**
  - `web.ts` - Baileys wrapper
  - `events.ts` - Event handler
  - `handlers.ts` - Message handler
- **Features:** Media, group management, status
- **Tests:** `src/whatsapp/*.test.ts`

#### Web Provider (`src/web/`)

- **Type:** Built-in HTTP provider
- **Auth:** Local or cloud
- **Key Files:**
  - `provider.ts` - Web endpoint
  - `routes.ts` - HTTP routes
- **Features:** REST API for messaging

#### LINE (`src/line/`)

- **Library:** @line/bot-sdk
- **Auth:** Channel ID + access token
- **Features:** Rich menus, templates

#### Feishu (`src/feishu/`)

- **Library:** @larksuite/node-sdk (or custom)
- **Auth:** App ID + secret
- **Features:** Bot commands, cards

---

## Part 3: Extension Channels (Plugins)

### Extension Channel Packages

**Location:** `/data/Code/openclaw/extensions/`

```
extensions/
├── discord/               Discord extension (overrides core)
├── telegram/              Telegram extension (overrides core)
├── slack/                 Slack extension (overrides core)
├── signal/                Signal extension (overrides core)
├── imessage/              iMessage extension (overrides core)
├── whatsapp/              WhatsApp extension (overrides core)
├── msteams/               Microsoft Teams (extension-only)
├── matrix/                Matrix/Riot (extension-only)
├── mattermost/            Mattermost (extension-only)
├── googlechat/            Google Chat (extension-only)
├── tlon/                  Tlon/Urbit (extension-only)
├── twitch/                Twitch (extension-only)
├── voice-call/            Voice call provider (extension-only)
├── zalo/                  Zalo (extension-only)
├── zalouser/              Zalo user account (extension-only)
├── line/                  LINE extension (overrides core)
├── nextcloud-talk/        Nextcloud Talk (extension-only)
├── nostr/                 Nostr (extension-only)
├── bluebubbles/           BlueBubbles relay (extension-only)
├── copilot-proxy/         Copilot proxy (extension-only)
└── ... (more extensions)
```

### Extension Package Structure

```
extensions/<channel-name>/
├── package.json           # Extension deps (NOT workspace:*)
├── src/
│   ├── index.ts          # Plugin entry point
│   ├── plugin.ts         # Plugin class/implementation
│   ├── channel.ts        # Channel class (if applicable)
│   ├── types.ts          # Type definitions
│   └── ...               # Other implementation files
├── dist/                 # Compiled output
├── tsconfig.json         # TypeScript config
├── README.md             # Extension documentation
└── LICENSE
```

### Extension Plugin Entry Point

**File:** `extensions/<name>/src/index.ts`

```typescript
import { definePlugin } from "openclaw/plugin-sdk";
import { MyChannelPlugin } from "./plugin";

export default definePlugin({
  id: "my-channel",
  name: "My Channel",
  version: "1.0.0",
  plugin: MyChannelPlugin,
  // Additional config
});
```

### Extension Dependencies Best Practices

**File:** `extensions/<name>/package.json`

```json
{
  "name": "@openclaw/ext-my-channel",
  "version": "1.0.0",
  "dependencies": {
    "my-channel-sdk": "^1.0.0"
  },
  "devDependencies": {
    "openclaw": "*",
    "typescript": "^5.0.0"
  },
  "peerDependencies": {
    "openclaw": "*"
  }
}
```

**Key Rules:**

- **Do NOT use** `workspace:*` in `dependencies` (breaks `npm install --omit=dev`)
- **Put core package** in `devDependencies` or `peerDependencies`
- **Runtime deps** in `dependencies` only
- **Plugin SDK** resolves `openclaw/plugin-sdk` via jiti alias at runtime

---

## Part 4: Channel Configuration & Discovery

### Channel Registry

**File:** `src/channels/registry.ts`

```typescript
export interface Channel {
  // Core interface that all channels implement
  id: string;
  name: string;

  // Message operations
  send(target, message): Promise<void>;
  receive(update): Promise<void>;

  // Optional features
  getStatus?(): Promise<Status>;
  getContacts?(): Promise<Contact[]>;
  configureGroup?(): Promise<void>;
}
```

### Channel Configuration

**File:** `src/channels/channel-config.ts`

Channels are configured via:

1. **User config** (`~/.openclaw/config.json`)
2. **Environment variables**
3. **CLI options** (`openclaw configure channels`)
4. **Onboarding** (`openclaw onboard`)

**Example Config:**

```json
{
  "channels": {
    "telegram": {
      "enabled": true,
      "token": "...",
      "allowFrom": ["123456789"]
    },
    "discord": {
      "enabled": true,
      "token": "...",
      "guilds": ["guild-id"]
    }
  }
}
```

### Channel Allowlists

**Location:** `src/channels/allowlists/`

Each channel can define access controls:

- `allowFrom` - Allowed sender IDs
- `allowGroups` - Allowed group/channel IDs
- `allowCommands` - Commands allowed from this channel

---

## Part 5: Shared Channel Infrastructure

### Message Dock

**File:** `src/channels/dock.ts`

- Central message queue/buffer for all channels
- Handles message acknowledgment
- Supports message deduplication
- Provides message ordering guarantees

### Acknowledgment Reactions

**File:** `src/channels/ack-reactions.ts`

- Per-channel acknowledgment reactions (emoji, thumbs-up, etc.)
- Configurable response markers
- Used to signal command completion

### Mention Gating

**File:** `src/channels/mention-gating.ts`

- Control who can mention the bot
- Prevent spam/abuse
- Per-channel allowlists

### Command Gating

**File:** `src/channels/command-gating.ts`

- Control which commands are available on which channels
- Per-channel command restrictions
- Override via configuration

### Conversation Labels

**File:** `src/channels/conversation-label.ts`

- Label conversations (1:1, group, thread, etc.)
- Use for routing/filtering
- Per-channel label schemes

### Reply Prefix Override

**File:** `src/channels/reply-prefix.ts`

- Per-channel `responsePrefix` override
- Used in message formatting
- Allows "Bot: " → "Assistant: " customization

### Typing Indicators

**File:** `src/channels/typing.ts`

- Send typing indicators (channel supports it)
- Improve UX with visual feedback
- Optional per-channel

### Sender Identity

**File:** `src/channels/sender-identity.ts`

- Extract sender information
- Normalize across channels
- Privacy-aware handling

---

## Part 6: Plugin Architecture

### Plugin System Overview

**Locations:**

- Plugin SDK: `src/plugin-sdk/`
- Plugin Registry: `src/plugins/registry.ts`
- Extension Plugins: `extensions/*/`

### Plugin Types

Plugins can extend OpenClaw with:

1. **New Channels** - Add messaging platform support
2. **Authentication Providers** - New LLM/API auth
3. **Memory Backends** - Custom context storage
4. **Tools** - New agent capabilities
5. **Utilities** - Diagnostic, caching, etc.

### Plugin SDK

**File:** `src/plugin-sdk/index.ts`

```typescript
export interface PluginConfig {
  id: string; // Unique plugin ID
  name: string; // Display name
  version: string; // Semantic version
  plugin: PluginClass; // Plugin implementation
  author?: string;
  description?: string;
}

export interface Plugin {
  initialize(config: PluginConfig): Promise<void>;
  destroy?(): Promise<void>;
  // Additional methods
}
```

### Plugin Registration

**File:** `src/plugins/registry.ts`

- Discovers plugins at startup
- Validates plugin signatures
- Manages plugin lifecycle
- Handles plugin conflicts

### Plugin Loading

Plugins are loaded:

1. From `extensions/*/dist/index.js`
2. Via npm package resolution
3. With dependency isolation
4. In specific order (dependencies first)

### Example: Creating a Channel Extension

```typescript
// extensions/my-channel/src/plugin.ts
import { definePlugin } from "openclaw/plugin-sdk";

export class MyChannelPlugin implements Channel {
  async initialize() {
    // Set up connection
  }

  async send(target, message) {
    // Send message
  }

  async receive(update) {
    // Handle incoming
  }
}

// extensions/my-channel/src/index.ts
export default definePlugin({
  id: "my-channel",
  name: "My Channel",
  version: "1.0.0",
  plugin: MyChannelPlugin,
});
```

---

## Part 7: Channel Integration Points

### Message Lifecycle

```
External Service
    ↓
Channel.receive(update)
    ↓
Message Dock (channels/dock.ts)
    ↓
Routing (src/routing/)
    ↓
Commands/Agent Processing
    ↓
Response Generation
    ↓
Channel.send(target, message)
    ↓
External Service
```

### Configuration Flow

```
User (CLI or config file)
    ↓
src/config/store.ts
    ↓
Channel Config (src/channels/channel-config.ts)
    ↓
Individual Channel Module
    ↓
External Service Connection
```

### Onboarding Flow

```
openclaw onboard
    ↓
onboard-channels.ts (src/commands/)
    ↓
Interactive prompts
    ↓
Auth selection (auth-choice.ts)
    ↓
Channel credential storage
    ↓
Channel activation
```

---

## Part 8: Multi-Channel Routing

### Routing System

**Location:** `src/routing/`

- Routes messages to appropriate channel handlers
- Manages multi-channel responses
- Coordinates cross-channel operations

### Addressing

Channels use different addressing schemes:

| Channel  | Address Format | Example            |
| -------- | -------------- | ------------------ |
| Telegram | User ID        | `123456789`        |
| Discord  | Channel ID     | `guild-channel-id` |
| Slack    | Channel ID     | `C123456789`       |
| Signal   | Phone number   | `+1234567890`      |
| WhatsApp | Phone number   | `1234567890`       |
| iMessage | Apple ID       | `user@icloud.com`  |

### Cross-Channel Messaging

Some operations work across channels:

- Broadcasting (send to multiple channels)
- Channel linking (forward between channels)
- Shared context (conversation history)

---

## Part 9: Channel Status & Health

### Channel Status

**File:** `src/commands/status.ts`

Channels report status:

- Connected/disconnected
- Last activity
- Error state
- Credential expiry

### Health Checks

**File:** `src/commands/health.ts`

Periodic health checks:

- Connection status
- Credential validity
- API rate limits
- Service availability

### Doctor Command

**File:** `src/commands/doctor.ts`

Diagnostic tool:

- Checks all channel configurations
- Validates credentials
- Suggests fixes
- Shows error history

---

## Part 10: Adding a New Channel

### Step-by-Step Guide

#### Option A: Core Channel (Built-in)

1. **Create module** `src/my-channel/`
2. **Implement interface:**
   ```typescript
   // src/my-channel/channel.ts
   export class MyChannel implements Channel {
     async send(target, message) { ... }
     async receive(update) { ... }
   }
   ```
3. **Register in registry:**
   ```typescript
   // src/channels/registry.ts
   import { MyChannel } from "../my-channel/channel";
   registry.register("my-channel", MyChannel);
   ```
4. **Add configuration:**
   ```typescript
   // src/commands/configure.channels.ts
   case 'my-channel':
     // Handle setup
   ```
5. **Add onboarding:**
   ```typescript
   // src/commands/onboard-channels.ts
   'my-channel': { ... }
   ```
6. **Add tests:**
   ```typescript
   // src/my-channel/*.test.ts
   ```
7. **Document:**
   ```markdown
   <!-- docs/channels/my-channel.md -->
   ```

#### Option B: Extension Channel (Plugin)

1. **Create extension:**

   ```bash
   mkdir extensions/my-channel
   cd extensions/my-channel
   npm init -y
   ```

2. **Create structure:**

   ```
   extensions/my-channel/
   ├── package.json
   ├── tsconfig.json
   ├── src/
   │   ├── index.ts        # Plugin entry
   │   ├── channel.ts      # Channel impl
   │   └── types.ts        # Types
   ├── dist/
   └── README.md
   ```

3. **Implement plugin:**

   ```typescript
   // src/index.ts
   import { definePlugin } from "openclaw/plugin-sdk";
   import { MyChannel } from "./channel";

   export default definePlugin({
     id: "my-channel",
     name: "My Channel",
     version: "1.0.0",
     plugin: MyChannel,
   });
   ```

4. **Configure dependencies:**
   - `my-channel-sdk` in `dependencies`
   - `openclaw` in `devDependencies`
   - Avoid `workspace:*`

5. **Build and test:**

   ```bash
   pnpm build
   pnpm test
   ```

6. **Document in `README.md`**

---

## Part 11: Testing Channels

### Channel Unit Tests

**Pattern:** `src/<channel>/*.test.ts`

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { MyChannel } from './channel';

describe('MyChannel', () => {
  let channel: MyChannel;

  beforeEach(() => {
    channel = new MyChannel({ token: 'test-token' });
  });

  it('should send message', async () => {
    await channel.send('target', { text: 'hello' });
    expect(channelSpy).toHaveBeenCalledWith(...);
  });
});
```

### Channel Integration Tests

**Pattern:** `src/<channel>/*.e2e.test.ts`

Test with live API (if credentials available):

```bash
LIVE=1 pnpm test:live
```

### Mock Channels for Testing

Use in test utilities:

```typescript
// src/test-utils/mock-channel.ts
export class MockChannel implements Channel {
  async send() {
    /* track calls */
  }
  async receive() {
    /* handle */
  }
}
```

---

## Part 12: Channel Monitoring & Logging

### Channel Logging

**File:** `src/logging/`

Each channel should log:

- Connection events
- Message send/receive
- Errors with context
- Rate limit warnings

**Pattern:**

```typescript
import { createLogger } from "../logging/logger";
const logger = createLogger("telegram");

logger.info("Connected to Telegram");
logger.error("Failed to send message", { error, target });
```

### Metrics & Observability

Optional telemetry:

- Message count per channel
- Error rate
- Latency
- Connection uptime

---

## Part 13: Performance Considerations

### Message Throughput

- Use batching for bulk operations
- Implement rate limiting per channel
- Cache frequently accessed data

### Connection Management

- Connection pooling where applicable
- Graceful disconnect on shutdown
- Reconnection strategy for network failures

### Memory Usage

- Stream large files instead of buffering
- Clean up temporary data
- Monitor for leaks in long-running processes

---

## Part 14: Security & Privacy

### Credential Handling

- Never log credentials
- Store in `~/.openclaw/credentials/`
- Use environment variables for deployment
- Rotate credentials regularly

### User Data Privacy

- Don't store messages unnecessarily
- Comply with platform ToS
- Implement data retention policies
- Support user data deletion

### Message Validation

- Validate all incoming messages
- Check sender permissions
- Rate limit suspicious activity
- Log security events

---

## Part 15: Quick Reference

### Core Channels (10)

- Telegram, Discord, Slack, Signal, iMessage, WhatsApp, Web, LINE, Feishu, + shared

### Extension Channels (20+)

- msteams, matrix, mattermost, googlechat, tlon, twitch, voice-call, zalo, etc.

### Key Files

- Channel interface: `src/channels/registry.ts`
- Discovery: `src/plugins/registry.ts`
- Configuration: `src/channels/channel-config.ts` + `src/config/store.ts`
- Onboarding: `src/commands/onboard-channels.ts`
- Testing: Colocated `*.test.ts` files

### Configuration Locations

- User config: `~/.openclaw/config.json`
- Channel credentials: `~/.openclaw/credentials/`
- Source config types: `src/channels/channel-config.ts`

### Common Commands

```bash
openclaw channels                      # List channels
openclaw configure channels            # Configure channels
openclaw channels status              # Check status
openclaw onboard                      # Interactive setup
openclaw doctor                       # Diagnostics
```

---

**Last Updated:** 2026-02-05
**For latest docs, see:** https://docs.openclaw.ai/channels
**GitHub:** https://github.com/openclaw/openclaw/tree/main/extensions
