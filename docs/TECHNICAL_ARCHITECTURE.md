# ReachFlow — Technical Architecture

> Last updated: December 2026

---

## 1. Technology Stack

### Selected Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Runtime** | Node.js ≥ 18 LTS | Mature, widely available, strong TypeScript support |
| **Language** | TypeScript 5.x (strict mode) | Type safety, better IDE support, maintainability |
| **CLI Framework** | Commander.js (`commander`) | Zero dependencies, clean API, excellent TypeScript support via `@commander-js/extra-typings`, ~50M weekly downloads |
| **Validation** | Zod | Type-safe schema validation, runtime + compile-time types, excellent error messages |
| **Database** | SQLite (via `better-sqlite3`) | Local-first, zero-config, fast, portable, single-file |
| **ORM** | Drizzle ORM | TypeScript-first, lightweight, excellent SQLite support, type-safe queries |
| **Prompts** | `@inquirer/prompts` | Modern, modular interactive prompts for Node.js |
| **Terminal Output** | `chalk` + `cli-table3` | Coloured output and formatted tables |
| **Testing** | Vitest | Fast, TypeScript-native, Jest-compatible API |
| **Build** | tsup | Zero-config TypeScript bundler using esbuild |
| **Linting** | ESLint + Prettier | Standard code quality tooling |
| **Package Manager** | npm | Target distribution platform |

### Technology Decisions and Trade-offs

#### Why Commander.js over Yargs and Oclif

| Criteria | Commander | Yargs | Oclif |
|----------|-----------|-------|-------|
| Dependencies | 0 | ~7 | ~30 |
| TypeScript support | Built-in (extra-typings) | @types/yargs (verbose) | Built-in (class-based) |
| Install size | Small | Medium | Large (22MB+) |
| Plugin system | No | No | Yes |
| Learning curve | Low | Medium | High |

**Decision**: Commander.js. Our CLI has ~15-25 commands, not 200+. Oclif's plugin system and scaffolding are unnecessary overhead. Commander's zero-dependency approach and clean TypeScript support make it the right fit. If we need plugins later, we can add a simple plugin architecture ourselves.

#### Why SQLite over PostgreSQL (for CLI)

- **Local-first**: No server required. Database is a single file in `.reachcraft/`.
- **Portable**: Users can copy, backup, and move their database.
- **Zero-config**: No installation, no connection strings, no migrations server.
- **Fast**: SQLite is faster than PostgreSQL for single-user workloads.
- **Future**: Phase 7 introduces PostgreSQL for the SaaS backend. The CLI's local SQLite stores a subset of data; cloud sync pushes to PostgreSQL.

#### Why @libsql/client over better-sqlite3

- **No native compilation**: `better-sqlite3` requires `node-gyp` and C++ compilation, which fails on newer Node.js versions (tested: fails on Node 26). `@libsql/client` uses WASM and works on all platforms without compilation.
- **Cross-platform**: No pre-built binary issues on ARM, Alpine, or exotic platforms.
- **Performance trade-off**: Slightly slower than native `better-sqlite3`, but negligible for a single-user CLI tool managing thousands (not millions) of contacts.
- **Drizzle ORM support**: Drizzle supports both drivers interchangeably.

#### Why Drizzle ORM over alternatives

- **TypeScript-first**: Full type safety from schema to query results.
- **Lightweight**: No heavy runtime or migration server.
- **SQLite-native**: Excellent `better-sqlite3` driver support.
- **Migration support**: Built-in migration system.
- **Query style**: SQL-like API that's readable and debuggable.

Alternatives considered:
- **Prisma**: Heavier, requires Prisma Client generation, less suited for library embedding.
- **Knex**: Good but lacks compile-time type safety for query results.
- **Raw SQL**: Too much boilerplate for the number of queries we'll write.

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    CLI Layer                         │
│  Commander.js commands → Input parsing → Validation │
├─────────────────────────────────────────────────────┤
│                  Application Layer                   │
│  Use cases, orchestration, business rules           │
├─────────────────────────────────────────────────────┤
│                   Domain Layer                       │
│  Contacts, Audiences, Invitations, Events, RSVP,    │
│  Consent, Channels (entities and value objects)     │
├─────────────────────────────────────────────────────┤
│                Infrastructure Layer                  │
│  Database (SQLite/Drizzle), File system, Config,    │
│  External APIs (future), Logging                    │
└─────────────────────────────────────────────────────┘
```

### Layer Responsibilities

**CLI Layer** (`src/cli/`, `src/commands/`)
- Parses command-line arguments and options
- Validates input using Zod schemas
- Formats output (table, JSON, CSV)
- Handles interactive prompts
- Delegates to Application Layer

**Application Layer** (`src/core/`)
- Use cases / application services
- Orchestrates domain operations
- Enforces business rules
- Manages transactions
- Coordinates between modules

**Domain Layer** (`src/modules/`)
- Entities (Contact, Audience, Invitation, Event, RSVP, ConsentRecord)
- Value objects (EmailAddress, PhoneNumber, ConsentStatus)
- Domain events (ContactImported, ConsentGranted, InvitationSent)
- Business rules and invariants

**Infrastructure Layer** (`src/database/`, `src/config/`, `src/security/`)
- Database connection and migrations
- Configuration file management
- Secret/credential storage
- External API clients
- Logging and error handling

## 3. Module Structure

```
src/
├── cli/
│   ├── program.ts              # Commander program setup
│   ├── output.ts               # Output formatting (table, JSON, CSV)
│   ├── prompts.ts              # Interactive prompt helpers
│   └── middleware.ts           # Shared CLI middleware (error handling, logging)
├── commands/
│   ├── init.ts
│   ├── contacts.ts             # contacts * subcommands
│   ├── audiences.ts
│   ├── invitations.ts
│   ├── events.ts
│   ├── rsvp.ts
│   ├── consent.ts
│   ├── channels.ts
│   ├── config.ts
│   ├── doctor.ts
│   ├── export.ts
│   ├── import.ts
│   └── completion.ts
├── core/
│   ├── app.ts                  # Application container / service locator
│   ├── errors.ts               # Custom error types
│   ├── events.ts               # Domain event bus
│   └── logger.ts               # Structured logging
├── modules/
│   ├── contacts/
│   │   ├── entity.ts           # Contact entity
│   │   ├── schema.ts           # Zod validation schemas
│   │   ├── repository.ts       # Database operations
│   │   ├── service.ts          # Business logic
│   │   ├── deduplication.ts    # Duplicate detection
│   │   ├── cleaning.ts         # Data cleaning/validation
│   │   └── import.ts           # Import from CSV/JSON/vCard
│   ├── audiences/
│   │   ├── entity.ts
│   │   ├── schema.ts
│   │   ├── repository.ts
│   │   └── service.ts
│   ├── invitations/
│   │   ├── entity.ts
│   │   ├── schema.ts
│   │   ├── repository.ts
│   │   ├── service.ts
│   │   └── templates.ts
│   ├── events/
│   │   ├── entity.ts
│   │   ├── schema.ts
│   │   ├── repository.ts
│   │   └── service.ts
│   ├── rsvp/
│   │   ├── entity.ts
│   │   ├── schema.ts
│   │   ├── repository.ts
│   │   └── service.ts
│   ├── consent/
│   │   ├── entity.ts
│   │   ├── schema.ts
│   │   ├── repository.ts
│   │   ├── service.ts
│   │   ├── audit.ts
│   │   └── suppression.ts
│   └── channels/
│       ├── types.ts            # Channel interface
│       ├── email.ts            # Email channel (Phase 5)
│       ├── sms.ts              # SMS channel (Phase 5)
│       ├── whatsapp.ts         # WhatsApp channel (Phase 5)
│       └── registry.ts         # Channel registry
├── database/
│   ├── connection.ts           # SQLite connection management
│   ├── schema.ts               # Drizzle table definitions
│   ├── migrations/             # SQL migration files
│   └── migrate.ts              # Migration runner
├── config/
│   ├── loader.ts               # Configuration loading
│   ├── schema.ts               # Configuration Zod schema
│   └── defaults.ts             # Default values
├── security/
│   ├── credentials.ts          # API credential management
│   ├── encryption.ts           # Local data encryption
│   ├── sanitise.ts             # Input sanitisation
│   └── audit.ts                # Audit logging
├── utils/
│   ├── ids.ts                  # ID generation (nanoid)
│   ├── dates.ts                # Date formatting/parsing
│   ├── validation.ts           # Shared validation utilities
│   └── fs.ts                   # File system helpers
└── index.ts                    # Entry point
```

## 4. Data Flow

### Example: Import Contacts

```
User runs: reachflow contacts import contacts.csv --format csv

1. CLI Layer (commands/contacts.ts)
   - Parse arguments: file=contacts.csv, format=csv
   - Validate file exists
   - Call service

2. Application Layer (core/app.ts → modules/contacts/service.ts)
   - Read file
   - Parse CSV rows
   - Validate each row against ContactSchema (Zod)
   - Check for duplicates (deduplication engine)
   - Create contact records in database
   - Log import event to audit trail
   - Return summary (imported, skipped, errors)

3. Infrastructure Layer (database/connection.ts)
   - Execute INSERT statements via Drizzle
   - Return results

4. CLI Layer (output)
   - Format and display summary table
```

## 5. Error Handling Strategy

```typescript
// Custom error hierarchy
class ReachFlowError extends Error {
  constructor(
    message: string,
    public code: string,
    public exitCode: number = 1,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ReachFlowError';
  }
}

class ValidationError extends ReachFlowError { /* exitCode: 2 */ }
class ConfigError extends ReachFlowError { /* exitCode: 3 */ }
class DatabaseError extends ReachFlowError { /* exitCode: 4 */ }
class ChannelError extends ReachFlowError { /* exitCode: 5 */ }
class ConsentViolationError extends ReachFlowError { /* exitCode: 6 */ }
```

All errors are caught at the CLI boundary and formatted consistently:
```
✗ Error: Invalid email address in row 14
  Code: VALIDATION_ERROR
  Details: "not-an-email" is not a valid email address
  Fix: Correct the email address and try again
```

## 6. Future SaaS Architecture (Phase 7+)

### How CLI Connects to Cloud

```
┌──────────────┐         ┌──────────────────┐         ┌──────────────┐
│  CLI (local)  │ ──HTTPS──▶ │  API Gateway     │ ──────▶ │  FastAPI      │
│  SQLite DB    │         │  (Cloudflare/    │         │  Backend      │
│               │         │   AWS API GW)    │         │               │
└──────────────┘         └──────────────────┘         └──────┬───────┘
                                                              │
                                                              ▼
                                                       ┌──────────────┐
                                                       │  PostgreSQL   │
                                                       │  + Redis      │
                                                       └──────────────┘
```

### Integration Points

1. **Authentication**: CLI authenticates with API key or OAuth2 device flow.
2. **Sync**: CLI pushes local data to cloud, pulls cloud data to local. Conflict resolution via last-write-wins or manual merge.
3. **Channel relay**: CLI sends messages via cloud API (which manages channel connections), not directly.
4. **Consent verification**: Cloud validates consent records before allowing message sends.

### Why This Architecture

- CLI remains functional offline (local SQLite).
- Cloud is optional — users can use CLI-only forever.
- When cloud is enabled, it adds: team collaboration, multi-device sync, advanced analytics, web UI.
- The domain layer is shared between CLI and future web frontend.

## 7. Build and Distribution

```bash
# Development
npm run dev                    # tsup watch mode
npm test                       # vitest

# Build
npm run build                  # tsup → dist/

# Distribution
npm pack                       # Create .tgz for testing
npm publish                    # Publish to npm registry
```

### Package Configuration

```json
{
  "name": "<package-name>",
  "version": "0.1.0",
  "type": "module",
  "bin": {
    "reachflow": "./dist/index.js"
  },
  "files": ["dist", "README.md", "LICENSE"],
  "engines": {
    "node": ">=18.0.0"
  }
}
```

## 8. Testing Strategy

| Level | Tool | Coverage Target |
|-------|------|----------------|
| Unit | Vitest | Domain logic, validation, deduplication |
| Integration | Vitest + test database | Repository operations, import/export |
| CLI | Vitest + child_process | Command parsing, output formatting |
| E2E | Manual | Full workflows (future: automated) |

### Key Areas to Test
- Contact validation and cleaning
- Duplicate detection algorithm
- Consent enforcement logic
- Import/export parsing
- Configuration loading
- Database migrations
- Error handling and exit codes

---

*This architecture will be refined as implementation progresses. The key principle: keep the domain layer independent of the CLI and infrastructure layers so the same business logic can serve both CLI and future SaaS interfaces.*
