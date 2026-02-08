# OpenClaw Codebase Patterns & Conventions

**Analysis Date:** 2026-02-05  
**Target:** `/data/Code/openclaw`  
**Analyzed Files:** `src/cli/deps.ts`, `src/gateway/server.impl.ts`, `src/infra/errors.ts`, `src/cron/service.ts`, `src/logging/subsystem.ts`, `src/telegram/send.ts`, `src/discord/send.ts`

---

## 1. Dependency Injection Pattern

**Pattern:** Factory function with typed dependencies

### Type Definition

```typescript
// Define interface using 'typeof' for type safety
export type CliDeps = {
  sendMessageWhatsApp: typeof sendMessageWhatsApp;
  sendMessageTelegram: typeof sendMessageTelegram;
  sendMessageDiscord: typeof sendMessageDiscord;
  sendMessageSlack: typeof sendMessageSlack;
  sendMessageSignal: typeof sendMessageSignal;
  sendMessageIMessage: typeof sendMessageIMessage;
};
```

### Factory Function

```typescript
export function createDefaultDeps(): CliDeps {
  return {
    sendMessageWhatsApp,
    sendMessageTelegram,
    sendMessageDiscord,
    sendMessageSlack,
    sendMessageSignal,
    sendMessageIMessage,
  };
}
```

### Usage

```typescript
// In gateway server initialization
const deps = createDefaultDeps();

// Pass to services/handlers
const channelManager = createChannelManager({ deps, loadConfig, ... });
```

### Key Principles

- ✅ **Type-first approach:** Define `CliDeps` type before implementation
- ✅ **Use `typeof`:** Derive types from actual implementations
- ✅ **Single responsibility:** Each factory creates one dependency set
- ✅ **Testability:** Easy to mock by providing alternate implementations
- ✅ **Extensibility:** Can create specialized versions (e.g., `createOutboundSendDeps`)

---

## 2. Logging System

**Pattern:** Hierarchical subsystem-based structured logging

### Logger Creation

```typescript
import { createSubsystemLogger } from "../logging/subsystem.js";

// Create root logger
const log = createSubsystemLogger("gateway");

// Create child loggers for subsystems
const logCanvas = log.child("canvas");
const logDiscovery = log.child("discovery");
const logTailscale = log.child("tailscale");
const logChannels = log.child("channels");
```

### Logger API

```typescript
export type SubsystemLogger = {
  subsystem: string;
  trace: (message: string, meta?: Record<string, unknown>) => void;
  debug: (message: string, meta?: Record<string, unknown>) => void;
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, meta?: Record<string, unknown>) => void;
  fatal: (message: string, meta?: Record<string, unknown>) => void;
  raw: (message: string) => void;
  child: (name: string) => SubsystemLogger;
};
```

### Usage Examples

```typescript
// Simple message
log.info("gateway: starting server on port 18789");

// With metadata
logCanvas.warn("canvas host failed to start", {
  error: err,
  port: canvasPort,
});

// Error logging
logCron.error(`failed to start: ${String(err)}`);

// Child logger (creates "gateway/discovery" subsystem)
logDiscovery.info("bonjour service started");
```

### Output Format

Console output includes:

- **Timestamp** (optional, configurable)
- **[subsystem]** prefix (color-coded)
- **Message** (color-coded by level)
- **Metadata** (in file logs)

Example: `12:34:56 [gateway/canvas] Canvas host started on port 3456`

### Key Principles

- ✅ **Hierarchical naming:** Use forward slashes (`gateway/canvas/server`)
- ✅ **Consistent subsystems:** Follow existing naming conventions
- ✅ **Metadata for context:** Include error objects, IDs, relevant data
- ✅ **Child loggers:** Create subsystem-specific loggers
- ✅ **Avoid string interpolation in metadata:** Pass objects for structured logging

---

## 3. Error Handling

**Pattern:** Custom error classes + utility functions for safe error manipulation

### Custom Error Classes

```typescript
export class DiscordSendError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "DiscordSendError";
  }
}

// Usage
throw new DiscordSendError("Failed to send message", "RATE_LIMITED");
```

### Error Utilities (`src/infra/errors.ts`)

```typescript
// Extract error code safely
export function extractErrorCode(err: unknown): string | undefined;

// Format error message from any error type
export function formatErrorMessage(err: unknown): string;

// Format with stack trace for uncaught errors
export function formatUncaughtError(err: unknown): string;
```

### Usage Pattern

```typescript
try {
  const result = await riskyOperation();
  return result;
} catch (err) {
  const code = extractErrorCode(err);
  const message = formatErrorMessage(err);

  log.error(`Operation failed: ${message}`, {
    code,
    operation: "riskyOperation",
  });

  throw err; // Re-throw after logging
}
```

### Key Principles

- ✅ **Custom errors extend Error:** Always call `super(message)`
- ✅ **Set `this.name`:** Aids debugging and stack traces
- ✅ **Use utility functions:** Never assume error shape
- ✅ **Log before re-throwing:** Capture context at error site
- ✅ **Include error code:** Helps with error categorization

---

## 4. TypeScript Conventions

### Type vs Interface

```typescript
// Use 'type' for:
// - Unions
export type ChannelId = "telegram" | "discord" | "slack" | "signal";

// - Aliases
export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

// - Function types
export type EventHandler = (event: Event) => Promise<void>;

// Use 'interface' for:
// - Object shapes
export interface CronService {
  start(): Promise<void>;
  stop(): void;
  status(): Promise<StatusReport>;
}

// - Extendable contracts
export interface BaseConfig {
  enabled: boolean;
}
export interface GatewayConfig extends BaseConfig {
  port: number;
}
```

### Type-Only Exports

```typescript
// Separate type exports from value exports
export type { CronEvent, CronServiceDeps } from "./service/state.js";
export { CronService } from "./service.js";
```

### Typeof Pattern

```typescript
// Derive types from implementations
export type CliDeps = {
  sendMessageTelegram: typeof sendMessageTelegram;
  // Ensures type matches actual function signature
};
```

### Strict Typing

```typescript
// ❌ Avoid
function process(data: any) { ... }

// ✅ Use specific types
function process(data: unknown) {
  if (typeof data === "string") {
    return data.toUpperCase();
  }
  throw new Error("Expected string");
}

// ✅ Use type guards
function isConfig(value: unknown): value is Config {
  return typeof value === "object" && value !== null && "port" in value;
}
```

### Readonly for Immutability

```typescript
export type Config = {
  readonly port: number;
  readonly channels: readonly string[];
};
```

---

## 5. Service Class Pattern

**Pattern:** Thin wrapper over functional operations module

### Structure

```
src/cron/
├── service.ts          # Public service class (thin wrapper)
├── service/
│   ├── state.ts        # State factory
│   ├── ops.ts          # Actual operations (pure functions)
│   ├── locked.ts       # Locking helpers
│   └── normalize.ts    # Normalization logic
```

### Implementation

```typescript
// src/cron/service.ts
import * as ops from "./service/ops.js";
import { type CronServiceDeps, createCronServiceState } from "./service/state.js";

export class CronService {
  private readonly state;

  constructor(deps: CronServiceDeps) {
    this.state = createCronServiceState(deps);
  }

  async start() {
    await ops.start(this.state);
  }

  stop() {
    ops.stop(this.state);
  }

  async list(opts?: { includeDisabled?: boolean }) {
    return await ops.list(this.state, opts);
  }
}
```

### Key Principles

- ✅ **Private state:** Encapsulate via `private readonly state`
- ✅ **Delegate to ops:** Keep class methods thin
- ✅ **State factory:** Use `createCronServiceState(deps)`
- ✅ **Testable ops:** Operations are pure functions
- ✅ **Single responsibility:** Class is API boundary, ops are logic

---

## 6. File Organization

### Directory Structure

```
src/
├── cli/              # CLI command implementations
├── commands/         # Command handlers
├── infra/            # Infrastructure utilities (errors, logging, retry, etc.)
├── gateway/          # Gateway server implementation
├── channels/         # Channel integrations (common code)
├── telegram/         # Telegram channel implementation
├── discord/          # Discord channel implementation
├── slack/            # Slack channel implementation
├── cron/             # Cron service
├── agents/           # Agent system
├── hooks/            # Plugin hooks
└── logging/          # Logging infrastructure

extensions/           # Plugin extensions (workspace packages)
├── msteams/         # MS Teams extension
├── matrix/          # Matrix extension
└── voice-call/      # Voice call extension
```

### File Naming Conventions

- `*.ts` - TypeScript source files
- `*.test.ts` - Colocated unit tests
- `*.e2e.test.ts` - End-to-end tests
- `*.types.ts` - Type definitions
- `*.impl.ts` - Implementation files (vs. interface definitions)

### Import Style

```typescript
// ESM with .js extension (required)
import { createSubsystemLogger } from "../logging/subsystem.js";

// Type-only imports
import type { CronServiceDeps } from "./service/state.js";

// Grouped imports
import path from "node:path"; // Node.js stdlib
import { Bot, HttpError } from "grammy"; // Dependencies
import { loadConfig } from "../config/config.js"; // Local modules
```

---

## 7. Async/Await Patterns

### Prefer async/await

```typescript
// ✅ Good
async function loadData() {
  const config = await loadConfig();
  const channels = await loadChannels(config);
  return { config, channels };
}

// ❌ Avoid .then() chains
function loadData() {
  return loadConfig()
    .then((config) => loadChannels(config))
    .then((channels) => ({ config, channels }));
}
```

### Parallel Execution

```typescript
// Use Promise.all() for independent operations
const [channels, config, health] = await Promise.all([
  loadChannels(),
  loadConfig(),
  getHealthSnapshot(),
]);
```

### Error Handling

```typescript
// Always use try/catch in async functions
async function sendMessage(text: string) {
  try {
    const result = await api.sendMessage(text);
    log.info("Message sent successfully");
    return result;
  } catch (err) {
    log.error(`Send failed: ${formatErrorMessage(err)}`);
    throw err;
  }
}
```

### Fire-and-Forget with Error Handling

```typescript
// Use void for promises you don't await
void cron.start().catch((err) => logCron.error(`failed to start: ${String(err)}`));

// Never leave unhandled promise rejections
// ❌ Bad
cron.start(); // Unhandled rejection!

// ✅ Good
void cron.start().catch(handleError);
```

---

## 8. Testing Patterns

### Framework: Vitest

- **Coverage threshold:** 70% (lines, branches, functions, statements)
- **Test location:** Colocated with source files (`*.test.ts`)
- **E2E tests:** Separate with `*.e2e.test.ts` suffix

### Basic Test Structure

```typescript
import { describe, it, expect, vi } from "vitest";

describe("CronService", () => {
  it("should start successfully", async () => {
    const mockDeps = {
      broadcast: vi.fn(),
      loadConfig: vi.fn().mockReturnValue({ cron: { enabled: true } }),
    };

    const service = new CronService(mockDeps);
    await service.start();

    expect(mockDeps.broadcast).toHaveBeenCalled();
  });

  it("should handle start errors", async () => {
    const mockDeps = {
      broadcast: vi.fn().mockRejectedValue(new Error("Network error")),
    };

    const service = new CronService(mockDeps);

    await expect(service.start()).rejects.toThrow("Network error");
  });
});
```

### Mocking with vi

```typescript
// Mock functions
const mockFn = vi.fn();
const mockFnWithReturn = vi.fn().mockReturnValue(42);
const mockAsyncFn = vi.fn().mockResolvedValue({ data: "test" });

// Mock modules
vi.mock("../config/config.js", () => ({
  loadConfig: vi.fn().mockReturnValue({ port: 18789 }),
}));

// Spy on objects
const spy = vi.spyOn(logger, "error");
expect(spy).toHaveBeenCalledWith(expect.stringContaining("failed"));
```

---

## 9. Code Style Guidelines

### Comments

- Add brief comments for tricky or non-obvious logic
- Avoid stating the obvious
- Focus on **why**, not **what**

```typescript
// ✅ Good - explains why
// Debounce to avoid feedback loops from rapid file watcher events
const skillsRefreshDelayMs = 30_000;

// ❌ Bad - states the obvious
// Set delay to 30 seconds
const skillsRefreshDelayMs = 30_000;
```

### File Length

- **Guideline:** Keep files under ~700 LOC
- **Not a hard limit:** Split when it improves clarity
- Prefer extracting helpers over creating "V2" copies

### Formatting

- Enforced via **Oxlint** and **Oxfmt**
- Run `pnpm check` before commits
- Auto-format on save (recommended)

---

## Summary Checklist

When adding new code to OpenClaw:

- [ ] Use `createDefaultDeps()` pattern for dependency injection
- [ ] Create subsystem logger with `createSubsystemLogger()`
- [ ] Use error utilities from `src/infra/errors.ts`
- [ ] Prefer `type` for unions/aliases, `interface` for objects
- [ ] Use `export type` for type-only exports
- [ ] Add `.js` extension to all relative imports (ESM)
- [ ] Follow async/await patterns (no `.then()` chains)
- [ ] Handle all promise rejections (use `void` + `.catch()` for fire-and-forget)
- [ ] Colocate tests with source files (`*.test.ts`)
- [ ] Add comments for non-obvious logic
- [ ] Run `pnpm check` before committing
- [ ] Keep files focused and under ~700 LOC

---

_Generated by Scientist Agent_
_Analysis of OpenClaw repository at `/data/Code/openclaw`_
