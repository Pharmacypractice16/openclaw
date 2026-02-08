# OpenClaw CLI Architecture Patterns

## Overview

The OpenClaw CLI uses **Commander.js** for argument parsing and command registration, with a modular architecture separating CLI concerns from business logic. The design emphasizes testability, dependency injection, and graceful error handling.

---

## 1. CLI Argument Parsing (`src/cli/argv.ts`)

### Core Functions

**Flag Detection:**

- `hasHelpOrVersion(argv)` - Detects `-h`, `--help`, `-v`, `-V`, `--version`
- `hasFlag(argv, name)` - Checks if a flag is present (stops at `--` terminator)
- `getFlagValue(argv, name)` - Gets value for flag (supports `--name value` and `--name=value` syntax)
- `getVerboseFlag(argv, options)` - Helper for `--verbose` and optional `--debug`
- `getPositiveIntFlagValue(argv, name)` - Parses int flags with validation

**Command Path Extraction:**

- `getCommandPath(argv, depth)` - Extracts positional args up to depth (excludes flags)
- `getPrimaryCommand(argv)` - Gets first positional arg (e.g., "agent", "agents")

**Argv Normalization:**

- `buildParseArgv(params)` - Normalizes argv considering:
  - Raw args vs fallback args vs `process.argv`
  - Executable detection (Node, Bun, openclaw binary)
  - Handles both direct binary execution and `npm run openclaw` patterns

**State Migration Guard:**

- `shouldMigrateState(argv)` - Skips state migration for read-only commands:
  - `health`, `status`, `sessions`, `memory status`, `agent` commands
  - Prevents unnecessary file system operations during quick queries

### Pattern: Flag Terminator (`--`)

```typescript
// Stops flag parsing at --
const args = ["--verbose", "--", "--not-a-flag"];
hasFlag(args, "--not-a-flag"); // false
```

---

## 2. Dependency Injection (`src/cli/deps.ts`)

### CliDeps Interface

```typescript
export type CliDeps = {
  sendMessageWhatsApp: typeof sendMessageWhatsApp;
  sendMessageTelegram: typeof sendMessageTelegram;
  sendMessageDiscord: typeof sendMessageDiscord;
  sendMessageSlack: typeof sendMessageSlack;
  sendMessageSignal: typeof sendMessageSignal;
  sendMessageIMessage: typeof sendMessageIMessage;
};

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

### Pattern: Provider Docking

- Maps channel send functions for outbound delivery
- `createOutboundSendDeps(deps)` adapts CLI deps to infra layer
- **Testing:** Mock `createDefaultDeps()` to stub channel implementations
- **Extension:** Add new channel send function to `CliDeps` and adapter

---

## 3. Progress & UI (`src/cli/progress.ts`)

### createCliProgress Options

```typescript
type ProgressOptions = {
  label: string;
  indeterminate?: boolean; // True = no percent, just spinner
  total?: number; // For percentage calculation
  enabled?: boolean; // Noop if false
  delayMs?: number; // Delay before display (default 0)
  stream?: NodeJS.WriteStream; // Defaults to stderr
  fallback?: "spinner" | "line" | "log" | "none";
};
```

### Fallback Rendering Strategy

1. **OSC Progress** (if terminal supports it) - `osc-progress` library
2. **Spinner** (TTY) - `@clack/prompts` spinner with theme
3. **Line** (TTY, fallback="line") - Single-line progress with clear/rewrite
4. **Log** (non-TTY, fallback="log") - Throttled logging every 250ms
5. **None** - Disabled

### API

```typescript
const progress = createCliProgress({ label: "Processing", total: 100 });
progress.setLabel("New label");
progress.setPercent(50);
progress.tick(); // Increment by 1
progress.done(); // Clean up

// Or use wrapper:
await withProgress({ label: "..." }, async (progress) => {
  progress.tick();
});
```

### Active Progress Tracking

- Maintains `activeProgress` counter to prevent nested spinners
- Returns noop reporter if progress already active
- Registers/unregisters TTY progress line for multi-progress safety

---

## 4. Terminal UI & Theming

### Lobster Palette (`src/terminal/palette.ts`)

```typescript
const LOBSTER_PALETTE = {
  accent: "#FF5A2D", // Primary: orange
  accentBright: "#FF7A3D",
  accentDim: "#D14A22",
  info: "#FF8A5B",
  success: "#2FBF71", // Green
  warn: "#FFB020", // Yellow
  error: "#E23D2D", // Red
  muted: "#8B7F77", // Gray
};
```

**Usage Pattern:** `theme.accent(text)`, `theme.success(text)`, etc.

### Table Rendering (`src/terminal/table.ts`)

**Features:**

- ANSI-aware wrapping (doesn't split inside escape sequences)
- Column flex layout with min/max width constraints
- Unicode or ASCII borders
- Cell alignment (left, right, center)
- Multi-line cell wrapping

**Example:**

```typescript
renderTable({
  columns: [
    { key: "name", header: "Name", flex: true },
    { key: "status", header: "Status", minWidth: 10 },
  ],
  rows: [{ name: "Agent-1", status: "running" }],
  border: "unicode",
  padding: 1,
  width: process.stdout.columns,
});
```

---

## 5. Command Registration (`src/cli/program/register.agent.ts`)

### Pattern: Commander.js Chain

```typescript
program
  .command("agent")
  .description("Run an agent turn via the Gateway")
  .requiredOption("-m, --message <text>", "Message body")
  .option("-t, --to <number>", "Recipient in E.164")
  .option("--thinking <level>", "Thinking level...")
  .addHelpText("after", `\n${theme.heading("Examples:")}\n...`)
  .action(async (opts) => {
    const deps = createDefaultDeps();
    await runCommandWithRuntime(defaultRuntime, async () => {
      await agentCliCommand(opts, defaultRuntime, deps);
    });
  });
```

### Pattern: Help Examples

- Use `addHelpText("after", ...)` for contextual examples
- Format with `formatHelpExamples()` helper:
  ```typescript
  formatHelpExamples([
    ["command example 1", "Description"],
    ["command example 2", "Description"],
  ]);
  ```

### Pattern: Option Validation

```typescript
// hasExplicitOptions checks if user provided flag on CLI (vs config default)
const hasFlags = hasExplicitOptions(command, ["workspace", "model"]);
const nonInteractive = Boolean(opts.nonInteractive || hasFlags);
```

---

## 6. Command Implementation (`src/commands/`)

### Command Signature

```typescript
export async function agentsListCommand(
  opts: AgentsListOptions, // Type-safe options from CLI
  runtime: RuntimeEnv = defaultRuntime,
) {
  // Commands use runtime for logging:
  runtime.log(message);
  runtime.error(message);
  runtime.exit(code);
}
```

### Pattern: Config Loading

```typescript
const cfg = await requireValidConfig(runtime);
if (!cfg) {
  return; // requireValidConfig logs error and returns null
}
```

### Pattern: JSON + Text Output

```typescript
if (opts.json) {
  runtime.log(JSON.stringify(summaries, null, 2));
  return;
}
// Text formatting
const lines = summaries.map(formatSummary);
runtime.log(lines.join("\n"));
```

### Pattern: CLI Help Links

```typescript
formatCliCommand("openclaw agents list"); // Normalizes to current CLI name
formatDocsLink("/cli/agent", "docs.openclaw.ai/cli/agent");
```

---

## 7. Prompting (`src/cli/prompt.ts`)

### Simple Y/N Prompt

```typescript
export async function promptYesNo(question: string, defaultYes = false): Promise<boolean>;

// Honors global --yes flag: always returns true
// Honors global --verbose: auto-accepts if both set
```

### Clack Prompter Pattern

```typescript
const prompter = createClackPrompter();
// Used for wizard workflows in agents.commands.add.ts
```

---

## 8. Runtime Abstraction (`src/runtime.ts`)

### RuntimeEnv Interface

```typescript
type RuntimeEnv = {
  log: (message: string) => void;
  error: (message: string) => void;
  exit: (code: number) => void;
  // ... other methods
};

const defaultRuntime = {
  log: console.log,
  error: console.error,
  exit: process.exit,
};
```

**Pattern:** All commands accept optional `runtime` parameter for:

- Testing (inject mock runtime)
- Flexibility (custom logging, exit handling)

### Helper: runCommandWithRuntime

```typescript
await runCommandWithRuntime(defaultRuntime, async () => {
  // Sets up error boundaries, verbose handling
  await agentCliCommand(...);
});
```

---

## 9. Command Format & CLI Name (`src/cli/command-format.ts`)

### formatCliCommand

- Normalizes command strings to current CLI name
- Adds `--profile` flag if `OPENCLAW_PROFILE` env var set
- Handles `pnpm openclaw`, `npm run`, `npx openclaw`, `openclaw` invocations

```typescript
formatCliCommand("openclaw agents add");
// Returns: "openclaw agents add" or "pnpm openclaw agents add"
// Appends: " --profile staging" if env var set
```

---

## 10. Key Patterns Summary

### Option Validation

1. **Type-safe options:** Commander.js + TypeScript type from CLI
2. **Required options:** `.requiredOption(...)` on command
3. **Flag presence check:** `hasExplicitOptions(command, [...])` (user-provided vs default)
4. **Value parsing:** `.option(..., defaultValue)` with custom validators

### Error Handling

1. **Validation early:** Check options before async work
2. **User-friendly messages:** Include command suggestions
3. **Graceful exit:** `runtime.exit(1)` after `runtime.error(msg)`
4. **Config errors:** `requireValidConfig()` returns null and logs

### Testing

1. **Mock createDefaultDeps()** to stub channel sends
2. **Inject runtime** for custom log capture
3. **Use buildParseArgv()** for argv normalization in tests

### UI/UX

1. **Use theme for colors:** `theme.accent()`, `theme.success()`, etc.
1. **Use palette tokens:** Never hardcode colors
1. **Progress for long ops:** `createCliProgress()` with fallback support
1. **Help examples:** Always add with `formatHelpExamples()`
1. **Documentation links:** Use `formatDocsLink()` for consistency

### Dependency Injection Pattern

- Commands accept `deps: CliDeps` parameter
- `createDefaultDeps()` creates production instance
- Mocked in tests, extended for new channels

---

## Files to Review

| File                                | Purpose                                |
| ----------------------------------- | -------------------------------------- |
| `src/cli/argv.ts`                   | Argument parsing utilities             |
| `src/cli/deps.ts`                   | Dependency injection for channel sends |
| `src/cli/progress.ts`               | Progress bar/spinner wrapper           |
| `src/cli/prompt.ts`                 | User input (Y/N prompts)               |
| `src/terminal/palette.ts`           | Color tokens (Lobster palette)         |
| `src/terminal/table.ts`             | Table rendering with ANSI support      |
| `src/cli/program/register.agent.ts` | Agent command registration example     |
| `src/commands/agents.commands.*.ts` | Command implementations                |
| `src/runtime.ts`                    | Runtime abstraction for I/O            |

---

## Extended Architecture Notes

### Why This Design?

1. **Argv utilities:** Handles multiple invocation patterns (npm, bun, direct binary)
2. **Dependency injection:** Decouples CLI from channel implementations
3. **Progress abstraction:** Adapts to terminal capabilities gracefully
4. **Runtime injection:** Enables testing without side effects
5. **Table rendering:** ANSI-safe for any terminal width

### Extensibility Points

1. **New channel:** Add to `CliDeps`, implement send function, register in `createDefaultDeps()`
2. **New command:** Follow agent command pattern: options type, validation, config load, output format
3. **New progress mode:** Extend fallback types in `ProgressOptions`
4. **Custom palette:** Extend `LOBSTER_PALETTE` with new tokens
