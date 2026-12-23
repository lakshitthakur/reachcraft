# ReachFlow — npm Distribution

> Last updated: December 2026

---

## 1. Package Name Investigation

### Critical Finding: "ReachFlow" Brand Conflict

**An existing product called "ReachFlow" exists at reachflow.me.** This product is:
- A WhatsApp/OTP messaging API platform
- Has `@reachflow/sdk` published on npm (Node.js SDK)
- Has `reachflow` published on PyPI (Python SDK, v0.3.1)
- Has API documentation at docs.reachflow.me
- Uses API keys prefixed `rfl_live_` and `rfl_sandbox_`

### npm Registry Check

The bare name `reachflow` currently returns HTTP 404 on the npm registry, meaning the unscoped package name is technically available. However:

**Strong recommendation: Do NOT use `reachflow` as the npm package name.**

Reasons:
1. **Brand confusion**: The existing ReachFlow is in the adjacent domain (messaging APIs). Users will confuse the two.
2. **Trademark risk**: The existing ReachFlow has established brand presence with SDKs, documentation, and users.
3. **SEO collision**: Search results for "reachflow" will be dominated by the existing product.
4. **Professional risk**: Publishing a package with a name that conflicts with an existing product in the same domain is unprofessional and potentially litigious.

### Alternative Names Considered

| Name | npm Available | Executable | Assessment |
|------|--------------|------------|------------|
| `reachflow` | Technically yes | `reachflow` | ❌ Brand conflict |
| `reachcraft` | ✅ Yes | `reachcraft` | ✅ Professional, unique |
| `reachdeck` | ✅ Yes | `reachdeck` | ✅ Clean, memorable |
| `reachkit` | ✅ Yes | `reachkit` | ✅ Simple, descriptive |
| `contactcraft` | ✅ Yes | `contactcraft` | ✅ Descriptive |
| `pingreach` | ✅ Yes | `pingreach` | ⚠️ Sounds like a monitoring tool |
| `reachpad` | ✅ Yes | `reachpad` | ⚠️ Sounds like a notepad app |
| `invitely` | ✅ Yes | `invitely` | ⚠️ Too narrow (only invitations) |

### Recommendation

**Use `reachcraft` as the npm package name** with `reachcraft` as the CLI executable.

Rationale:
- Unique and memorable
- No brand conflicts
- "Craft" implies building/care — consistent with consent-first values
- Available on npm
- Short enough for comfortable CLI usage
- Domain `reachcraft.dev` or `reachcraft.io` may be available for future use

**Alternative recommendation**: `reachkit` — shorter, more utilitarian.

### Decision Required from Human

Before publishing, the following must be confirmed:
1. Final package name choice
2. Whether to check trademark databases (USPTO, IP Australia)
3. Whether to secure a domain name
4. Whether to create a GitHub organisation/account

## 2. Package Configuration

### package.json

```json
{
  "name": "reachcraft",
  "version": "0.1.0",
  "description": "Contact intelligence and invitation management from the command line",
  "type": "module",
  "bin": {
    "reachcraft": "./dist/index.js"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "scripts": {
    "build": "tsup",
    "dev": "tsup --watch",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint src/ tests/",
    "lint:fix": "eslint src/ tests/ --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc --noEmit",
    "prepublishOnly": "npm run build"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "keywords": [
    "cli",
    "contacts",
    "invitations",
    "events",
    "rsvp",
    "consent",
    "messaging",
    "email",
    "sms",
    "whatsapp",
    "privacy"
  ],
  "author": "",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": ""
  },
  "homepage": "",
  "bugs": {
    "url": ""
  }
}
```

### Key Configuration Decisions

1. **`"type": "module"`** — ESM throughout. Modern Node.js, better tree-shaking.
2. **`"bin"`** — Maps `reachcraft` command to `dist/index.js`.
3. **`"files"`** — Only ship `dist/`, `README.md`, and `LICENSE`. Exclude `src/`, `tests/`, `docs/`.
4. **`"engines"`** — Node.js 18+ for ESM support, `fetch`, and LTS status.

## 3. Build Configuration

### tsup.config.ts

```typescript
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node18',
  outDir: 'dist',
  clean: true,
  splitting: false,
  sourcemap: true,
  dts: false,
  banner: {
    js: '#!/usr/bin/env node',
  },
  // Don't bundle Node.js built-ins
  external: ['better-sqlite3'],
  // better-sqlite3 is a native module — it must remain external
});
```

### Why tsup

- Zero-config TypeScript bundling via esbuild
- Fast builds (< 1 second)
- Handles ESM + shebang correctly
- Sourcemap support
- No webpack overhead

## 4. Publishing Checklist

Before publishing to npm:

- [ ] **Finalise package name** — Confirm `reachcraft` or alternative
- [ ] **Create npm account** — If not already registered
- [ ] **Verify email** — npm requires verified email for publishing
- [ ] **Enable 2FA** — npm recommends 2FA for publishing
- [ ] **Complete package.json** — Fill in author, repository, homepage, bugs
- [ ] **Write comprehensive README.md** — Installation, usage, examples
- [ ] **Choose license** — MIT recommended for open source
- [ ] **Create .gitignore** — Exclude `node_modules/`, `dist/`, `.reachflow/`, `.env`
- [ ] **Test package locally** — `npm pack` and install from `.tgz`
- [ ] **Verify CLI works after install** — `npx reachcraft --help`
- [ ] **Set initial version** — `0.1.0` for initial release
- [ ] **Create GitHub repository** — For source code, issues, and documentation
- [ ] **Add CI/CD** — GitHub Actions for testing and publishing

## 5. Version Management

### Semantic Versioning

```
MAJOR.MINOR.PATCH

0.1.0  → Initial release (CLI foundation)
0.2.0  → Contact management improvements
0.3.0  → Audience and invitation engine
1.0.0  → Stable release with event/RSVP support
1.1.0  → Messaging channel integrations
2.0.0  → Breaking changes (if any)
```

### Pre-1.0 Strategy

- `0.x.y` releases may include breaking changes.
- Each minor version (`0.1`, `0.2`, etc.) represents a feature milestone.
- Patch versions (`0.1.1`, `0.1.2`) are bug fixes only.

## 6. Distribution Workflow

```bash
# 1. Development
npm run dev            # Watch mode during development
npm test               # Run tests
npm run typecheck      # Type checking

# 2. Pre-release checks
npm run lint           # Lint check
npm run format:check   # Format check
npm run build          # Production build
npm pack               # Create .tgz, inspect contents
tar -tzf reachcraft-0.1.0.tgz  # Verify package contents

# 3. Test locally
npm install -g ./reachcraft-0.1.0.tgz
reachcraft --help
reachcraft init --defaults
reachcraft doctor

# 4. Publish (with human approval)
npm publish            # Publish to npm registry
npm publish --tag beta # Publish beta version
npm deprecate "reachcraft@0.1.0" "Use 0.1.1 instead"  # Deprecate old version
```

## 7. .npmignore vs files Field

Using the `files` field in `package.json` is preferred over `.npmignore`:

```json
{
  "files": [
    "dist",
    "README.md",
    "LICENSE",
    "CHANGELOG.md"
  ]
}
```

This ensures only necessary files are included, keeping the package small.

## 8. Native Module Consideration

**Resolved**: The original plan used `better-sqlite3` (native C++ addon). During Phase 1 setup, `better-sqlite3` failed to compile on Node.js 26 due to V8 API changes. The library has been replaced with `@libsql/client` (WASM-based), which:
- Requires no native compilation
- Works on all Node.js versions (18+)
- Works on all platforms (macOS, Linux, Windows × x64/arm64)
- Is fully supported by Drizzle ORM
- Has negligible performance difference for single-user CLI workloads

This eliminates the native module risk entirely.

---

*No package has been published. The publishing workflow requires explicit human approval at each step.*
