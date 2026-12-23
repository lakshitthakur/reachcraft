# ReachCraft

> Contact intelligence and invitation management from the command line.

**ReachCraft** is a CLI tool for managing authorised contacts, building personalised invitations, tracking RSVPs, and communicating through approved messaging channels — all from your terminal.

## Why ReachCraft?

- **CLI-first**: No GUI required. Scriptable, automatable, developer-friendly.
- **Consent-aware**: Unknown consent is never treated as permission. Every message send requires a verified consent record.
- **Local-first**: Your data stays on your machine. No cloud account required.
- **Privacy-by-design**: Built with Australian Spam Act 2003, Privacy Act 1988, and GDPR principles in mind.
- **Open source**: MIT licensed. Inspect the code, contribute, fork.

## Status

**v0.1.0 — Pre-release (Phase 1)**

This is an early pre-release containing the CLI foundation, workspace initialisation, and diagnostic tooling. Most commands are **stubs** that will be implemented in Phase 2. See [docs/ROADMAP.md](docs/ROADMAP.md) for the full development plan.

## Installation

```bash
npm install -g reachcraft
```

Requires Node.js 18 or later.

### Verify Installation

```bash
reachcraft --version
reachcraft doctor
```

## Quick Start

```bash
# Initialise a workspace in the current directory
reachcraft init

# Run diagnostics to check your setup
reachcraft doctor
```

## Implemented Commands (v0.1.0)

| Command | Description | Status |
|---------|-------------|--------|
| `reachcraft init` | Initialise a new workspace | ✅ Working |
| `reachcraft doctor` | Diagnose setup issues | ✅ Working |
| `reachcraft config` | Manage CLI configuration | 🔲 Stub |
| `reachcraft contacts` | Manage contacts (all subcommands) | 🔲 Stub |

### Stub Commands

The following commands are registered but not yet functional. They will print a message indicating they are coming in Phase 2.

| Command | Planned in |
|---------|-----------|
| `reachcraft contacts import` | Phase 2 |
| `reachcraft contacts list` | Phase 2 |
| `reachcraft contacts get` | Phase 2 |
| `reachcraft contacts add` | Phase 2 |
| `reachcraft contacts update` | Phase 2 |
| `reachcraft contacts remove` | Phase 2 |
| `reachcraft contacts clean` | Phase 2 |
| `reachcraft contacts deduplicate` | Phase 2 |
| `reachcraft contacts groups` | Phase 2 |
| `reachcraft config list/get/set/reset` | Phase 2 |

### Planned Commands (Not Yet Registered)

The following commands are designed but not yet registered in the CLI. They will be added in later phases.

| Command | Planned in |
|---------|-----------|
| `reachcraft audiences` | Phase 3 |
| `reachcraft invitations` | Phase 3 |
| `reachcraft events` | Phase 4 |
| `reachcraft rsvp` | Phase 4 |
| `reachcraft consent` | Phase 3+ |
| `reachcraft channels` | Phase 5 |
| `reachcraft export` | Phase 2 |
| `reachcraft import` | Phase 2 |

Run `reachcraft --help` to see all registered commands.

## Limitations (v0.1.0)

This pre-release has significant limitations:

- **No database**: Contact data cannot be stored, queried, or persisted. The SQLite database will be implemented in Phase 2.
- **No contact import**: CSV, JSON, and vCard import commands are stubs.
- **No contact management**: CRUD operations for contacts are stubs.
- **No messaging**: No messaging channels are configured or available.
- **No audience/invitation/event support**: These command groups are not yet registered.
- **No export/import**: Data portability commands are not yet available.
- **Single-user only**: No team collaboration or cloud sync.
- **macOS/Linux tested**: Windows compatibility has not been verified.
- **Node.js 18–26**: Tested on Node.js 26.4.0. Older 18.x versions are supported by the `engines` field but have not been individually tested.

## Uninstall

```bash
# Remove the global package
npm uninstall -g reachcraft

# Optionally, remove any workspaces you created
rm -rf .reachcraft/
```

## Requirements

- Node.js 18 or later
- npm 8 or later

## Development

```bash
# Clone the repository
git clone https://github.com/lakshitthakur/reachcraft.git
cd reachcraft

# Install dependencies
npm install

# Run in development mode (watch)
npm run dev

# Run tests
npm test

# Type checking
npm run typecheck

# Lint
npm run lint

# Build
npm run build
```

## Technology Stack

- **TypeScript** — Type-safe throughout
- **Commander.js** — CLI framework
- **Zod** — Runtime validation
- **nanoid** — ID generation
- **chalk** — Terminal colours
- **Vitest** — Testing
- **tsup** — Building

Future phases will add SQLite (via @libsql/client) and Drizzle ORM for local database support.

## Documentation

- [Product Vision](docs/PRODUCT_VISION.md)
- [Market Research](docs/MARKET_RESEARCH.md)
- [Competitor Analysis](docs/COMPETITOR_ANALYSIS.md)
- [CLI Specification](docs/CLI_SPECIFICATION.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Security and Privacy](docs/SECURITY_AND_PRIVACY.md)
- [Data Model](docs/DATA_MODEL.md)
- [npm Distribution](docs/NPM_DISTRIBUTION.md)
- [Roadmap](docs/ROADMAP.md)
- [Phase 1 Report](docs/PHASE_1_REPORT.md)
- [v0.1.0 Release Audit](docs/V0.1.0_RELEASE_AUDIT.md)
- [v0.1.0 Release Checklist](docs/V0.1.0_RELEASE_CHECKLIST.md)

## Contributing

This project is in early development. Contribution guidelines will be published once the codebase is more mature.

## License

MIT — see [LICENSE](LICENSE) for details.

## A Note on Naming

The internal codename for this project was "ReachFlow." During research, we discovered that [ReachFlow](https://reachflow.me) is an existing product (a WhatsApp/OTP API platform with SDKs on npm and PyPI). To avoid brand confusion, the npm package name has been changed to **ReachCraft**.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for the full development plan.

| Phase | Status | Description |
|-------|--------|-------------|
| 1 — Research & Foundation | ✅ Complete | Market research, architecture, documentation |
| 2 — CLI Core & Contacts | 🔲 Planned | Contact management, import/export, cleaning |
| 3 — Audiences & Invitations | 🔲 Planned | Audience segmentation, invitation engine |
| 4 — Events & RSVP | 🔲 Planned | Event management, RSVP tracking |
| 5 — Messaging | 🔲 Planned | Email, SMS, WhatsApp, Telegram integrations |
| 6 — Campaigns | 🔲 Planned | Automation, analytics |
| 7 — SaaS Backend | 🔲 Planned | Cloud sync, web UI, team features |
| 8 — Global Expansion | 🔲 Planned | Multi-language, additional channels |
