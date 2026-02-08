# OpenClaw Codebase Documentation

**Comprehensive architecture and reference guides for OpenClaw developers.**

Generated: 2026-02-05

---

## Quick Navigation

### For First-Time Contributors

1. Start with **ARCHITECTURE_SUMMARY.md** - Get the big picture
2. Read **MODULE_GUIDE.md** - Understand module organization
3. Check **CHANNEL_AND_PLUGIN_GUIDE.md** - If working on channels/plugins
4. Browse official docs: https://docs.openclaw.ai/

### For Specific Tasks

- **Adding a feature?** → MODULE_GUIDE.md (Module Purpose Matrix)
- **Debugging an issue?** → ARCHITECTURE_SUMMARY.md (Critical Paths)
- **Creating a plugin?** → CHANNEL_AND_PLUGIN_GUIDE.md (Plugin Architecture)
- **Adding a channel?** → CHANNEL_AND_PLUGIN_GUIDE.md (Adding a New Channel)
- **Writing tests?** → ARCHITECTURE_SUMMARY.md (Test Architecture)
- **Releasing?** → ARCHITECTURE_SUMMARY.md (Versioning & Release Channels)

---

## Documentation Files in This Directory

### 1. ARCHITECTURE_SUMMARY.md

**Complete architectural overview of OpenClaw.**

**Contents:**

- Executive overview & key statistics
- 51 source modules organized by function
- 611 documentation files structure
- 33 extension plugins system
- 3 mobile/desktop applications (iOS, Android, macOS)
- Test architecture & patterns
- Build system & development workflow
- Dependency patterns & critical paths
- Versioning locations for releases

**Use when:**

- Understanding overall project structure
- Learning module responsibilities
- Planning new features
- Preparing releases
- Debugging architectural issues

**Key Sections:**

- Part 1: Core Directory Structure
- Part 2: Source Code Modules (51 Total)
- Part 3: Documentation Structure
- Part 4: Extensions System (33 Plugins)
- Part 5: Mobile & Desktop Applications
- Part 8: Build & Development
- Part 14: Statistics Summary

---

### 2. MODULE_GUIDE.md

**Quick reference for working with specific modules.**

**Contents:**

- Module directory tree (51 modules)
- Module purpose matrix (by concern)
- Module dependency tiers (10 levels)
- Finding code (quick lookup table)
- File organization patterns
- Critical modules to understand
- Configuration locations
- Common tasks (add command, fix bug, etc.)
- Module size reference

**Use when:**

- Looking for where code lives
- Understanding module relationships
- Starting a specific task (add CLI command, debug message routing, etc.)
- Finding test files
- Understanding pattern/conventions

**Key Sections:**

- "Finding Code: Quick Lookup" - Direct reference table
- "Module Relationships (Dependency Graph)" - Tier system
- "Common Tasks" - Step-by-step recipes
- "Module Size Reference" - Code scope expectations

---

### 3. CHANNEL_AND_PLUGIN_GUIDE.md

**Deep dive into messaging channels and plugin system.**

**Contents:**

- Messaging channel architecture overview
- 10 core channels (built-in modules)
- 20+ extension channels (plugins)
- Channel interface & implementation details
- Plugin system architecture
- Plugin SDK & registration
- Channel configuration & discovery
- Shared channel infrastructure
- Step-by-step: Adding a new channel (core vs. extension)
- Testing channels
- Channel monitoring & logging
- Security & privacy considerations

**Use when:**

- Working on channel implementations
- Creating plugins (especially channel plugins)
- Understanding message flow across channels
- Adding support for a new messaging platform
- Debugging channel-specific issues
- Understanding channel configuration

**Key Sections:**

- "Part 2: Core Channels (Built-in)" - Existing implementation details
- "Part 3: Extension Channels (Plugins)" - Plugin structure
- "Part 10: Adding a New Channel" - Complete step-by-step guide
- "Part 11: Testing Channels" - Test patterns
- "Part 15: Quick Reference" - Fast lookup

---

## Directory Structure of Documentation

```
.omc/
├── README.md                          ← You are here
├── ARCHITECTURE_SUMMARY.md            Complete architecture overview
├── MODULE_GUIDE.md                    Module reference & quick lookup
└── CHANNEL_AND_PLUGIN_GUIDE.md       Channel & plugin deep dive
```

---

## Quick Statistics

| Metric              | Count |
| ------------------- | ----- |
| Source Modules      | 51    |
| TypeScript Files    | 2,575 |
| Test Files          | 913   |
| Documentation Files | 611   |
| Extension Plugins   | 33    |
| Messaging Channels  | 30+   |
| Mobile/Desktop Apps | 3     |
| CLI Commands        | 50+   |

---

## Key Concepts

### Modules (51 Total)

Source code organized into 51 modules:

- **Infrastructure:** agents, gateway, config, sessions, security, etc.
- **CLI & Commands:** cli (argument parsing), commands (50+ implementations)
- **Channels:** telegram, discord, slack, signal, etc. (10 core + 20+ extensions)
- **Extensions:** plugins, plugin-sdk
- **Media:** media pipeline, vision, link understanding
- **Utilities:** utils, terminal, routing, providers, etc.

### Channels (30+)

Messaging platform integrations:

- **10 Core:** Telegram, Discord, Slack, Signal, iMessage, WhatsApp, Web, LINE, Feishu
- **20+ Extensions:** Microsoft Teams, Matrix, Mattermost, Google Chat, Twitch, Voice Call, Zalo, etc.

### Plugins (33)

Extensible packages in `extensions/`:

- Channel plugins (20+)
- Auth plugins (3)
- Memory plugins (2)
- Utility plugins (3)
- Others

### Applications (3)

- **iOS**: SwiftUI app (`apps/ios/`)
- **Android**: Kotlin app (`apps/android/`)
- **macOS**: Swift menubar app + IPC (`apps/macos/`)

### Test Architecture

- **Colocated:** `src/module/file.ts` → `src/module/file.test.ts`
- **Coverage:** 913 test files (vitest + V8)
- **Types:** Unit, E2E, Live (real APIs), Coverage validation

---

## Common Workflows

### I want to...

| Task                        | Go to                       | Quick Steps                |
| --------------------------- | --------------------------- | -------------------------- |
| **Understand the codebase** | ARCHITECTURE_SUMMARY.md     | Read Parts 1-2             |
| **Find a specific module**  | MODULE_GUIDE.md             | Use "Finding Code" table   |
| **Add a CLI command**       | MODULE_GUIDE.md             | See "Common Tasks" section |
| **Create a plugin**         | CHANNEL_AND_PLUGIN_GUIDE.md | See "Plugin Architecture"  |
| **Add a messaging channel** | CHANNEL_AND_PLUGIN_GUIDE.md | See "Part 10"              |
| **Understand message flow** | CHANNEL_AND_PLUGIN_GUIDE.md | See "Channel Integration"  |
| **Debug an issue**          | MODULE_GUIDE.md             | Find module, read tests    |
| **Write tests**             | ARCHITECTURE_SUMMARY.md     | See "Test Architecture"    |
| **Prepare a release**       | ARCHITECTURE_SUMMARY.md     | See "Versioning Locations" |
| **Understand routing**      | MODULE_GUIDE.md             | Find `src/routing/`        |

---

## Repository Information

**Project:** OpenClaw - Multi-platform messaging gateway & agent runtime
**License:** MIT
**Repository:** https://github.com/openclaw/openclaw
**Documentation:** https://docs.openclaw.ai/
**Current Version:** 2026.2.3

---

## File Organization

### Source Code

```
src/
├── agents/              Agent system, auth, sandbox
├── gateway/             WebSocket RPC gateway
├── channels/            Shared channel infrastructure
├── telegram/ ... feishu/  (10 core channel implementations)
├── cli/                 CLI argument parsing
├── commands/            50+ command implementations
├── config/              Configuration management
├── plugins/             Plugin discovery & loading
└── (51 modules total)
```

### Documentation

```
docs/
├── start/               Getting started
├── channels/            Channel-specific docs
├── cli/                 Command reference
├── gateway/             Gateway setup
├── providers/           LLM provider integration
├── reference/           API reference, releasing
├── platforms/           macOS, iOS, Android
└── (611 .md files total, including zh-CN/)
```

### Extensions

```
extensions/
├── discord/ ... zalouser/  (33 plugin packages)
└── (channel, auth, memory, utility plugins)
```

### Applications

```
apps/
├── ios/                 iOS app (SwiftUI)
├── android/             Android app (Kotlin)
├── macos/               macOS app (Swift)
└── shared/              Shared code
```

---

## Development Commands

```bash
# Install dependencies
pnpm install

# Build
pnpm build

# Type-check, lint, format
pnpm check

# Test
pnpm test
pnpm test:coverage
LIVE=1 pnpm test:live
pnpm test:docker:live-models

# Development
pnpm dev
pnpm dev:gateway

# CLI (in dev)
pnpm openclaw --help
pnpm openclaw channels
pnpm openclaw doctor
```

---

## Important Files

| File                          | Purpose                    |
| ----------------------------- | -------------------------- |
| `package.json`                | Project metadata & scripts |
| `src/entry.ts`                | CLI entry point            |
| `src/index.ts`                | Library export             |
| `CHANGELOG.md`                | Release notes              |
| `CLAUDE.md`                   | Project guidelines         |
| `docs/reference/RELEASING.md` | Release checklist          |

---

## Technology Stack

- **Language:** TypeScript (ESM)
- **Runtime:** Node.js 22+
- **Package Manager:** pnpm (also Bun supported)
- **Compiler:** tsdown
- **Linter/Formatter:** Oxlint, Oxfmt
- **Testing:** Vitest + V8 coverage
- **Build Tool:** tsdown
- **Mobile:** Swift (iOS/macOS), Kotlin (Android)

---

## Contact & Resources

- **GitHub Issues:** https://github.com/openclaw/openclaw/issues
- **Documentation:** https://docs.openclaw.ai/
- **GitHub Discussions:** https://github.com/openclaw/openclaw/discussions
- **Project CLAUDE.md:** `/data/Code/openclaw/CLAUDE.md`

---

## Notes for Developers

### Multi-Agent Safety

- Do NOT create/apply `git stash` (other agents may be working)
- Do NOT switch branches unless explicitly requested
- Keep unrelated WIP untouched
- Avoid cross-cutting state changes
- Focus on your changes; commit only those

### Code Style

- Follow existing patterns in each module
- Use dependency injection (`createDefaultDeps`)
- Keep files under ~700 LOC (guideline)
- Add comments for tricky logic
- Use Oxlint/Oxfmt for formatting

### Testing

- Write colocated `*.test.ts` files
- Aim for 70% coverage (V8 threshold)
- Run `pnpm test` before commits
- Use `LIVE=1` for real API tests

### Commits

- Use `scripts/committer` for staging/commits
- Keep commit messages concise & action-oriented
- Include scope (e.g., "telegram: fix message parsing")
- Reference related issues/PRs

### Documentation

- Use root-relative links: `[Link](/page)`
- No em dashes or apostrophes in headings
- Use placeholders for personal data
- Run `docs:build` to validate

---

## Document Versions

| Document                    | Last Updated | Scope                        |
| --------------------------- | ------------ | ---------------------------- |
| ARCHITECTURE_SUMMARY.md     | 2026-02-05   | Complete codebase structure  |
| MODULE_GUIDE.md             | 2026-02-05   | Module organization & lookup |
| CHANNEL_AND_PLUGIN_GUIDE.md | 2026-02-05   | Channel & plugin systems     |
| README.md                   | 2026-02-05   | This index & navigation      |

---

## Getting Help

1. **Looking for where code lives?** → MODULE_GUIDE.md (Finding Code section)
2. **Understanding architecture?** → ARCHITECTURE_SUMMARY.md (Parts 1-2)
3. **Working on channels/plugins?** → CHANNEL_AND_PLUGIN_GUIDE.md
4. **Need official documentation?** → https://docs.openclaw.ai/
5. **Specific command help?** → `openclaw <command> --help`
6. **Debugging?** → `openclaw doctor` (diagnostics)

---

## Summary

This documentation covers:

- ✓ 51 source modules and their purposes
- ✓ 30+ messaging channels (core + extensions)
- ✓ 33 plugin packages
- ✓ 3 mobile/desktop applications
- ✓ Build system and development workflow
- ✓ Test architecture
- ✓ Plugin creation guide
- ✓ Adding new channels
- ✓ Configuration & state management
- ✓ Release procedures

For detailed information on any topic, refer to the specific documentation file above.

---

**Last Updated:** 2026-02-05
**For latest updates:** https://github.com/openclaw/openclaw
**Official Documentation:** https://docs.openclaw.ai/
