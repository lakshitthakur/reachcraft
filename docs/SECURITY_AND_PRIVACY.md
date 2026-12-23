# ReachFlow — Security and Privacy Architecture

> Last updated: December 2026

---

## 1. Security Principles

1. **Local data stays local** — Contact data is stored in a local SQLite database. No data leaves the user's machine unless they explicitly configure cloud sync.
2. **Consent is non-negotiable** — The system never interprets unknown consent as permission. Every message send requires a verified consent record.
3. **Credentials are never hardcoded** — API keys and secrets are stored in `.env` files (gitignored) or environment variables, never in source code.
4. **Input is always validated** — All external input (file imports, user prompts, API responses) is validated against Zod schemas before processing.
5. **Audit everything** — All consent changes, message sends, and data modifications are logged with timestamps and context.
6. **Delete means delete** — When a user requests data deletion, it is permanently removed from the local database. There is no soft-delete purgatory.

## 2. Data Storage Security

### Local Database Protection

The SQLite database is stored at `.reachflow/data/reachflow.db`.

**Protection measures**:
- File permissions: Database file created with `0600` (owner read/write only) on Unix systems.
- Directory permissions: `.reachflow/` directory created with `0700`.
- No network exposure: SQLite is a local file database with no network listener.
- Integrity checking: `reachflow doctor` runs `PRAGMA integrity_check` on the database.

**Limitations** (acknowledged):
- SQLite does not support encryption at rest natively. The database file is readable by anyone with file system access.
- For sensitive contact data, users should ensure their file system is encrypted (FileVault on macOS, BitLocker on Windows, LUKS on Linux).
- Future: Optional SQLCipher integration for database encryption.

### Configuration File Protection

`.reachflow/config.json` — Workspace configuration (non-sensitive).
`.reachflow/.env` — API credentials (sensitive).

**Protection measures**:
- `.env` is added to `.gitignore` automatically during `reachflow init`.
- File permissions: `.env` created with `0600`.
- Credentials are never logged, never included in error messages, never displayed in `reachflow config list`.
- `reachflow doctor` checks `.env` file permissions and warns if too permissive.

## 3. API Credential Management

### Supported Credential Types (Phase 5+)

| Channel | Credential | Storage |
|---------|-----------|---------|
| Email (SMTP) | Host, port, username, password | `.env` |
| Email (API) | API key (SendGrid, etc.) | `.env` |
| SMS (Twilio) | Account SID, Auth Token | `.env` |
| WhatsApp (Twilio) | Account SID, Auth Token, WhatsApp number | `.env` |
| Telegram | Bot token | `.env` |

### Credential Security Rules

1. **Never log credentials** — Even in debug mode, credential values are masked: `sk-****1234`.
2. **Never include in errors** — Error messages reference credential names, not values.
3. **Environment variable precedence** — Environment variables override `.env` file values.
4. **Credential rotation** — `reachflow channels setup <channel>` re-runs credential configuration.
5. **Test before use** — `reachflow channels test <channel>` validates credentials before any message sends.

### .env File Template

```env
# Email (SMTP)
REACHFLOW_EMAIL_HOST=smtp.example.com
REACHFLOW_EMAIL_PORT=587
REACHFLOW_EMAIL_USER=noreply@example.com
REACHFLOW_EMAIL_PASSWORD=

# Email (API)
REACHFLOW_SENDGRID_API_KEY=

# SMS (Twilio)
REACHFLOW_TWILIO_ACCOUNT_SID=
REACHFLOW_TWILIO_AUTH_TOKEN=
REACHFLOW_TWILIO_PHONE_NUMBER=

# WhatsApp (via Twilio)
REACHFLOW_WHATSAPP_NUMBER=

# Telegram
REACHFLOW_TELEGRAM_BOT_TOKEN=
```

## 4. Input Sanitisation

### Contact Data Validation

All contact data is validated using Zod schemas before storage:

```typescript
const ContactSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/).optional(), // E.164
  firstName: z.string().max(200).optional(),
  lastName: z.string().max(200).optional(),
  // ...
});
```

### Input Sanitisation Rules

1. **Email addresses**: Validated against RFC 5322 pattern. Trimmed and lowercased.
2. **Phone numbers**: Validated against E.164 format. Non-numeric characters stripped (except `+` prefix).
3. **Names**: HTML entities escaped. Control characters stripped. Length limited.
4. **File imports**: File type detected by content (magic bytes), not extension. Maximum file size enforced (100MB).
5. **CSV/JSON parsing**: BOM characters stripped. Null bytes rejected. Encoding validated.

### Prevention of Injection Attacks

- **No shell execution** — ReachFlow never executes shell commands based on user input.
- **No SQL interpolation** — All database queries use parameterised statements via Drizzle ORM.
- **No eval/Function** — No dynamic code execution anywhere in the codebase.
- **Template sanitisation** — Invitation templates are plain text with variable substitution, not evaluated code.

## 5. Consent Architecture

### Consent as First-Class Entity

Consent is not a boolean flag on a contact. It's a separate entity with:

```typescript
interface ConsentRecord {
  id: string;
  contactId: string;
  channel: 'email' | 'sms' | 'whatsapp' | 'telegram' | 'instagram' | 'messenger';
  status: 'verified' | 'pending' | 'revoked' | 'expired';
  grantedAt: string | null;        // ISO 8601 timestamp
  grantedBy: string | null;        // How consent was obtained
  grantedVia: string | null;       // Source: 'form', 'phone', 'in-person', 'import'
  expiresAt: string | null;        // Optional expiration
  revokedAt: string | null;        // If revoked
  revokedBy: string | null;        // How consent was revoked
  purpose: string;                 // What consent was given for
  evidence: string | null;         // Reference to proof (form submission, etc.)
  createdAt: string;
  updatedAt: string;
}
```

### Consent Enforcement

Every message send operation follows this flow:

```
1. Resolve target contacts
2. For each contact:
   a. Check global suppression list → BLOCKED if present
   b. Check consent records for target channel
   c. If no consent record → BLOCKED (unknown consent ≠ permission)
   d. If consent status = 'revoked' → BLOCKED
   e. If consent status = 'expired' → BLOCKED
   f. If consent status = 'pending' → BLOCKED (unless --include-pending)
   g. If consent status = 'verified' → ALLOWED
3. Report blocked contacts with reasons
4. Send only to allowed contacts
```

### Consent Audit Trail

All consent changes are logged:

```
[AUDIT] 2026-12-23T10:15:00Z | consent.granted | contact: cnt_042 | channel: email | by: user | via: cli
[AUDIT] 2026-12-23T10:20:00Z | consent.revoked | contact: cnt_042 | channel: email | by: user | via: cli
```

## 6. Global Suppression List

The suppression list is a blocklist that prevents messages to specific addresses regardless of consent status.

```bash
reachflow consent suppress add user@example.com
reachflow consent suppress add +61412345678
```

**Properties**:
- Suppression takes priority over consent.
- Suppressed addresses are never messaged, even with verified consent.
- Suppression applies across all channels.
- Suppression list is exportable for compliance audits.
- Suppression list is checked before every message send.

## 7. Bulk Messaging Protection

### Safety Guards

1. **Confirmation required**: Any command sending to more than 10 contacts requires explicit `y/N` confirmation.
2. **Dry run first**: `--dry-run` flag available on all send commands.
3. **Consent filtering**: Contacts without verified consent are automatically excluded.
4. **Rate limiting**: Future: Built-in rate limiting for channel APIs to prevent accidental spam.
5. **Undo window**: Future: Ability to cancel pending message batches within a time window.

### Anti-Accidental-Send Measures

```bash
# This will prompt for confirmation
$ reachflow invitations send inv_001
⚠  This will send to 156 contacts:
   ✓ 142 with verified email consent
   ✗ 14 without verified consent (will be skipped)
   
   Channels: email (142)
   
? Continue? (y/N) _
```

```bash
# This bypasses confirmation (for automation)
$ reachflow invitations send inv_001 --yes
# Still enforces consent filtering
```

## 8. Data Export and Deletion

### Export (Right to Data Portability)

```bash
reachflow export all --output backup/
# Exports: contacts, consent records, events, invitations, RSVPs
# Formats: JSON (default), CSV
```

### Deletion (Right to Erasure)

```bash
reachflow contacts remove <id> --delete-all-data
# Removes: contact record, consent records, RSVP records
# Keeps: audit trail entries (marked as [DELETED])
```

```bash
reachflow contacts remove <id> --delete-everything
# Removes: all traces including audit entries
# Warning: This is irreversible and breaks audit compliance
```

## 9. Regulatory Compliance Notes

### Australian Spam Act 2003

Requirements:
- ✅ Consent before sending commercial electronic messages
- ✅ Identify the sender (name/ABN)
- ✅ Include unsubscribe facility
- ✅ Honour unsubscribe within 5 business days
- ✅ Do not send to non-existent addresses (address validation)

ReachFlow implementation:
- Consent records with channel-specific tracking
- Sender identity configurable per workspace
- Unsubscribe tracking via consent revocation
- Email/phone validation on import

### Australian Privacy Act 1988

Requirements:
- ✅ Collect only necessary personal information
- ✅ Notify individuals of collection
- ✅ Use/disclose only for primary purpose (or with consent)
- ✅ Protect from misuse/interference/loss
- ✅ Allow access and correction

ReachFlow implementation:
- Local storage (user controls their data)
- Export/delete commands
- Consent tracking
- File permission controls

### GDPR (EU) — Future Consideration

- Right to access: `reachflow export contacts --id <id>`
- Right to rectification: `reachflow contacts update <id>`
- Right to erasure: `reachflow contacts remove <id> --delete-everything`
- Right to data portability: `reachflow export all`
- Consent requirements: Built into consent architecture

### CAN-SPAM (US) — Future Consideration

- Physical address in emails: Configurable per workspace
- Unsubscribe mechanism: Consent revocation
- Opt-out honouring: Suppression list + consent revocation

## 10. Security Risks and Mitigations

| Risk | Severity | Mitigation |
|------|----------|------------|
| Database file readable by other users | Medium | File permissions (0600), document disk encryption |
| API credentials leaked via logs | High | Credential masking in all log output |
| Accidental bulk message send | High | Confirmation prompts, dry-run, consent filtering |
| Imported file contains malicious data | Medium | Input validation, size limits, encoding checks |
| SQLite database corruption | Low | Integrity checks in `doctor`, backup/restore commands |
| Dependency vulnerability | Medium | Regular `npm audit`, minimal dependency count |
| Credential stored in `.env` in plaintext | Medium | Document disk encryption requirement, future SQLCipher |

## 11. Security Development Practices

1. **No secrets in source code** — Enforced by `.gitignore` and code review.
2. **Dependency minimisation** — Only essential dependencies. Regular audits.
3. **Input validation everywhere** — Zod schemas for all external data.
4. **Parameterised queries** — No string concatenation in SQL.
5. **Error messages without sensitive data** — No credentials, no file paths in user-facing errors.
6. **Principle of least privilege** — CLI only requests permissions it needs.
7. **Regular security review** — Before each release, review consent enforcement, credential handling, and input validation.

---

*This document defines the security architecture for the CLI phase. Cloud security (Phase 7+) will require additional documentation covering authentication, authorisation, transport security, and multi-tenancy isolation.*
