# ReachFlow — CLI Specification

> Last updated: December 2026

---

## 1. Overview

ReachFlow is a CLI application distributed via npm. Users install it globally and interact with it through a command-line interface.

```bash
npm install -g <package-name>
reachflow <command> [subcommand] [options]
```

## 2. Command Structure

### 2.1 Top-Level Commands

```
reachflow init                    Initialise a new ReachFlow workspace
reachflow contacts                Manage contacts
reachflow audiences               Manage audience groups
reachflow invitations             Create and manage invitations
reachflow events                  Create and manage events
reachflow rsvp                    Manage RSVP responses
reachflow consent                 Manage consent records
reachflow channels                Configure messaging channels
reachflow config                  Manage CLI configuration
reachflow doctor                  Diagnose setup and configuration issues
reachflow export                  Export data (contacts, events, etc.)
reachflow import                  Import data from external sources
reachflow completion              Generate shell completion scripts
reachflow --version               Show version
reachflow --help                  Show help
```

### 2.2 Command Details

#### `reachflow init`

Initialises a new ReachFlow workspace in the current directory.

```bash
reachflow init                    # Interactive setup
reachflow init --name "My Event"  # Non-interactive with name
reachflow init --defaults         # Use all defaults
```

Creates:
- `.reachflow/` directory with SQLite database
- `.reachflow/config.json` with workspace configuration
- `.reachflow/.env` for API credentials (gitignored)

#### `reachflow contacts`

```bash
reachflow contacts import [file]           # Import contacts from CSV/JSON/vCard
reachflow contacts list [options]          # List contacts
reachflow contacts get <id>                # Get contact details
reachflow contacts add                     # Add contact interactively
reachflow contacts update <id>             # Update contact
reachflow contacts remove <id>             # Remove contact
reachflow contacts clean [options]         # Clean and validate contact data
reachflow contacts deduplicate [options]   # Find and merge duplicates
reachflow contacts groups                  # Manage contact groups
reachflow contacts groups create <name>    # Create a group
reachflow contacts groups list             # List groups
reachflow contacts groups add <group> <id> # Add contact to group
reachflow contacts groups remove <group> <id> # Remove contact from group
reachflow contacts export [options]        # Export contacts
```

Options for `list`:
```
--search <query>      Search by name, email, or phone
--group <name>        Filter by group
--channel <channel>   Filter by preferred channel
--consent <status>    Filter by consent status (verified, pending, none)
--format <format>     Output format: table, json, csv (default: table)
--limit <n>           Maximum results (default: 50)
--offset <n>          Pagination offset
```

#### `reachflow audiences`

Audiences are dynamic, rule-based contact segments.

```bash
reachflow audiences create <name>          # Create audience with rules
reachflow audiences list                   # List audiences
reachflow audiences get <id>               # Get audience details
reachflow audiences preview <id>           # Preview matching contacts
reachflow audiences update <id>            # Update audience rules
reachflow audiences delete <id>            # Delete audience
```

Audience rules examples:
```
--rule "group = 'VIP'"
--rule "consent.email = 'verified' AND last_contact > '2026-01-01'"
--rule "channel = 'whatsapp' AND tag = 'conference-2026'"
```

#### `reachflow invitations`

```bash
reachflow invitations create               # Create invitation interactively
reachflow invitations create --template <name> # Create from template
reachflow invitations list                 # List invitations
reachflow invitations get <id>             # Get invitation details
reachflow invitations send <id>            # Send invitation to audience
reachflow invitations send <id> --dry-run  # Preview without sending
reachflow invitations status <id>          # Check delivery status
reachflow invitations cancel <id>          # Cancel pending invitation
reachflow invitations templates            # Manage templates
reachflow invitations templates create     # Create template
reachflow invitations templates list       # List templates
```

#### `reachflow events`

```bash
reachflow events create                    # Create event interactively
reachflow events list                      # List events
reachflow events get <id>                  # Get event details
reachflow events update <id>               # Update event
reachflow events cancel <id>               # Cancel event
reachflow events delete <id>               # Delete event
reachflow events capacity <id>             # Show capacity/RSVP summary
```

#### `reachflow rsvp`

```bash
reachflow rsvp list <event-id>             # List RSVPs for an event
reachflow rsvp summary <event-id>          # RSVP summary (going, maybe, declined)
reachflow rsvp remind <event-id>           # Send reminders to non-respondents
reachflow rsvp export <event-id>           # Export RSVP data
reachflow rsvp respond <event-id>          # Respond to an invitation (for recipients)
```

#### `reachflow consent`

```bash
reachflow consent list                     # List consent records
reachflow consent get <contact-id>         # Get consent for a contact
reachflow consent grant <contact-id>       # Grant consent interactively
reachflow consent revoke <contact-id>      # Revoke consent
reachflow consent audit                    # View consent audit log
reachflow consent suppress                 # Manage global suppression list
reachflow consent suppress add <address>   # Add to suppression list
reachflow consent suppress remove <address># Remove from suppression list
reachflow consent suppress list            # List suppressed addresses
reachflow consent export                   # Export all consent records
```

#### `reachflow channels`

```bash
reachflow channels list                    # List configured channels
reachflow channels setup <channel>         # Configure a channel
reachflow channels test <channel>          # Send test message
reachflow channels status <channel>        # Check channel status
```

Supported channels (Phase 5+):
- `email` — SMTP or API-based email sending
- `sms` — Twilio or similar SMS provider
- `whatsapp` — Official WhatsApp Business Platform (via Twilio or Meta Direct)
- `telegram` — Telegram Bot API
- `instagram` — Instagram Messaging (via Meta)
- `messenger` — Facebook Messenger (via Meta)

#### `reachflow config`

```bash
reachflow config set <key> <value>         # Set configuration value
reachflow config get <key>                 # Get configuration value
reachflow config list                      # List all configuration
reachflow config reset                     # Reset to defaults
```

Configuration keys:
```
default_channel           Default messaging channel
timezone                  Workspace timezone
date_format               Date display format
log_level                 Logging level (debug, info, warn, error)
editor                    Preferred text editor
output_format             Default output format (table, json)
```

#### `reachflow doctor`

```bash
reachflow doctor                           # Full diagnostic check
```

Checks:
- Node.js version compatibility
- Database integrity
- Configuration validity
- Channel connectivity
- API credential validity
- Disk space
- Permissions

#### `reachflow export` / `reachflow import`

```bash
reachflow export contacts --format csv --output contacts.csv
reachflow export events --format json --output events.json
reachflow export all --output backup/      # Full data export

reachflow import contacts --file contacts.csv --format csv
reachflow import contacts --file contacts.vcf --format vcard
reachflow import contacts --file contacts.json --format json
```

## 3. Output Formats

All list/get commands support `--format`:

### Table (default)
```
┌──────────────────────────────────────────────────────┐
│ ID        │ Name           │ Email                │ Consent │
├──────────────────────────────────────────────────────┤
│ cnt_001   │ Ada Lovelace   │ ada@example.com      │ ✓       │
│ cnt_002   │ Alan Turing    │ alan@example.com     │ ✓       │
└──────────────────────────────────────────────────────┘
```

### JSON
```json
{
  "data": [...],
  "meta": {
    "total": 142,
    "limit": 50,
    "offset": 0
  }
}
```

### CSV
Standard CSV output for spreadsheet import.

## 4. Interactive Prompts

Commands that require complex input support interactive mode when arguments are omitted:

```bash
$ reachflow contacts add
? First name: Ada
? Last name: Lovelace
? Email: ada@example.com
? Phone: +44 7911 123456
? Preferred channel: (Use arrow keys)
  ❯ Email
    SMS
    WhatsApp
? Tags: vip, conference-2026
? Consent status: (Use arrow keys)
  ❯ Verified — explicit consent recorded
    Pending — consent not yet confirmed
    None — no consent recorded
✓ Contact created: cnt_042
```

## 5. Safety Guards

### Bulk Operation Confirmation
Any command that affects more than 10 contacts requires explicit confirmation:
```
⚠ This will send invitations to 156 contacts.
  - 142 with verified consent
  - 14 with pending consent (will be skipped)
? Continue? (y/N)
```

### Dry Run Mode
All send/modify commands support `--dry-run`:
```bash
reachflow invitations send inv_001 --dry-run
```

### Suppression List
Global suppression list prevents messages to opted-out addresses regardless of consent status.

### Consent Enforcement
Commands that send messages automatically filter out contacts without verified consent:
```
⚠ 14 contacts skipped — no verified consent
  Use --include-pending to include pending consent (not recommended)
  Use --force to override (requires explicit confirmation)
```

## 6. Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | General error |
| 2 | Invalid arguments |
| 3 | Configuration error |
| 4 | Database error |
| 5 | Channel/connection error |
| 6 | Consent violation blocked |
| 10 | Bulk operation cancelled by user |

## 7. Environment Variables

```
REACHFLOW_LOG_LEVEL          Override log level
REACHFLOW_DB_PATH            Override database path
REACHFLOW_CONFIG_DIR         Override config directory
REACHFLOW_NO_COLOR           Disable coloured output
REACHFLOW_JSON               Force JSON output
```

## 8. Shell Completion

```bash
# Bash
reachflow completion bash >> ~/.bashrc

# Zsh
reachflow completion zsh >> ~/.zshrc

# Fish
reachflow completion fish >> ~/.config/fish/completions/reachflow.fish
```

---

*This specification will be refined as implementation progresses. Commands marked for Phase 5+ (channels) are not implemented in the initial CLI.*
