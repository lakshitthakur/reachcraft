# ReachFlow — Data Model

> Last updated: December 2026

---

## 1. Overview

The data model is designed around five core entities: **Contacts**, **Consent Records**, **Audiences**, **Invitations**, and **Events** (with RSVPs). All entities use string-based IDs for portability and future cloud compatibility.

## 2. Entity Relationship Diagram

```
┌──────────┐     1:N     ┌───────────────┐
│ Contact  │────────────▶│ ConsentRecord │
└────┬─────┘             └───────────────┘
     │
     │ N:M
     ▼
┌──────────┐     N:M     ┌──────────────┐
│ Audience │────────────▶│   Contact    │
└──────────┘             └──────────────┘
     │
     │ 1:N
     ▼
┌──────────────┐    1:N    ┌────────┐    1:N    ┌──────┐
│ Invitation   │──────────▶│ Event  │──────────▶│ RSVP │
└──────────────┘           └────────┘           └──────┘
```

## 3. Table Definitions

### 3.1 Contacts

The central entity. Represents a person the user has authorised to manage.

```typescript
interface Contact {
  id: string;                    // Unique ID (nanoid, prefix: cnt_)
  firstName: string | null;
  lastName: string | null;
  email: string | null;          // Validated, lowercased
  phone: string | null;          // E.164 format
  organisation: string | null;
  title: string | null;
  preferredChannel: 'email' | 'sms' | 'whatsapp' | 'telegram' | null;
  notes: string | null;
  tags: string[];                // JSON array stored as text
  status: 'active' | 'archived';
  source: string | null;         // Import source: 'csv', 'vcard', 'manual', 'api'
  sourceRef: string | null;      // External reference ID from source
  createdAt: string;             // ISO 8601
  updatedAt: string;
}
```

**Constraints**:
- At least one of `email` or `phone` must be non-null.
- `email` must be a valid email address (validated on import/create).
- `phone` must be E.164 format (validated on import/create).
- Unique constraint on `email` (when non-null).
- Unique constraint on `phone` (when non-null).

### 3.2 Consent Records

Separate from contacts. One contact can have multiple consent records (one per channel).

```typescript
interface ConsentRecord {
  id: string;                    // Unique ID (prefix: cst_)
  contactId: string;             // FK → contacts.id
  channel: string;               // 'email' | 'sms' | 'whatsapp' | 'telegram' | 'instagram' | 'messenger'
  status: 'verified' | 'pending' | 'revoked' | 'expired';
  purpose: string;               // What the consent covers
  grantedAt: string | null;      // When consent was given
  grantedBy: string | null;      // Description of who recorded it
  grantedVia: string | null;     // 'form' | 'phone' | 'in-person' | 'import' | 'cli'
  expiresAt: string | null;      // Optional expiration date
  revokedAt: string | null;      // When consent was revoked
  revokedBy: string | null;      // Who revoked it
  revokedVia: string | null;     // How it was revoked
  evidence: string | null;       // Reference to proof (file path, URL, description)
  createdAt: string;
  updatedAt: string;
}
```

**Constraints**:
- Unique constraint on `(contactId, channel)` — one consent record per contact per channel.
- `status` transitions: `pending` → `verified` | `revoked`; `verified` → `revoked` | `expired`
- `revoked` and `expired` are terminal states. A new consent record must be created to re-grant.

### 3.3 Contact Groups (Static)

Named groups for manual contact organisation.

```typescript
interface ContactGroup {
  id: string;                    // Unique ID (prefix: grp_)
  name: string;                  // Unique name
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ContactGroupMembership {
  groupId: string;               // FK → contact_groups.id
  contactId: string;             // FK → contacts.id
  addedAt: string;
}
```

**Constraints**:
- Unique constraint on `(groupId, contactId)`.
- Unique constraint on group `name`.

### 3.4 Audiences (Dynamic Segments)

Rule-based contact segments. Audiences are computed, not stored as memberships.

```typescript
interface Audience {
  id: string;                    // Unique ID (prefix: aud_)
  name: string;
  description: string | null;
  rules: string;                 // JSON array of rule objects
  createdAt: string;
  updatedAt: string;
}

// Rule format
interface AudienceRule {
  field: string;                 // 'group', 'tag', 'channel', 'consent.status', 'created_after'
  operator: string;              // 'eq', 'neq', 'contains', 'gt', 'lt', 'exists'
  value: string;
}
```

### 3.5 Events

```typescript
interface Event {
  id: string;                    // Unique ID (prefix: evt_)
  title: string;
  description: string | null;
  startDate: string;             // ISO 8601
  endDate: string | null;        // ISO 8601
  timezone: string;              // IANA timezone (e.g., 'Australia/Sydney')
  location: string | null;       // Physical address or venue name
  locationUrl: string | null;    // Virtual event URL
  capacity: number | null;       // Max attendees (null = unlimited)
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  rsvpDeadline: string | null;   // ISO 8601
  createdAt: string;
  updatedAt: string;
}
```

### 3.6 Invitations

```typescript
interface Invitation {
  id: string;                    // Unique ID (prefix: inv_)
  eventId: string;               // FK → events.id
  audienceId: string | null;     // FK → audiences.id (optional, can be direct)
  templateId: string | null;     // FK → invitation_templates.id
  subject: string | null;        // For email invitations
  body: string;                  // Invitation content (plain text or template)
  channel: string;               // Target channel
  status: 'draft' | 'scheduled' | 'sent' | 'cancelled';
  scheduledAt: string | null;    // ISO 8601
  sentAt: string | null;         // ISO 8601
  createdAt: string;
  updatedAt: string;
}
```

### 3.7 Invitation Recipients

Tracks which contacts received which invitation and their delivery status.

```typescript
interface InvitationRecipient {
  id: string;                    // Unique ID (prefix: irp_)
  invitationId: string;          // FK → invitations.id
  contactId: string;             // FK → contacts.id
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'bounced';
  consentCheckPassed: boolean;   // Whether consent was verified at send time
  sentAt: string | null;
  deliveredAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
  createdAt: string;
}
```

**Constraints**:
- Unique constraint on `(invitationId, contactId)`.

### 3.8 RSVPs

```typescript
interface RSVP {
  id: string;                    // Unique ID (prefix: rsp_)
  eventId: string;               // FK → events.id
  contactId: string;             // FK → contacts.id
  invitationId: string | null;   // FK → invitations.id
  status: 'pending' | 'going' | 'maybe' | 'declined';
  respondedAt: string | null;    // ISO 8601
  guestCount: number;            // Number of additional guests (default: 0)
  notes: string | null;
  dietaryRequirements: string | null;
  createdAt: string;
  updatedAt: string;
}
```

**Constraints**:
- Unique constraint on `(eventId, contactId)`.

### 3.9 Invitation Templates

```typescript
interface InvitationTemplate {
  id: string;                    // Unique ID (prefix: tpl_)
  name: string;
  description: string | null;
  channel: string;               // Channel this template is designed for
  subject: string | null;        // Email subject line (with variable placeholders)
  body: string;                  // Template body (with variable placeholders)
  variables: string[];           // List of variables used in template
  createdAt: string;
  updatedAt: string;
}
```

### 3.10 Audit Log

```typescript
interface AuditEntry {
  id: string;                    // Unique ID (prefix: aud_log_)
  timestamp: string;             // ISO 8601
  action: string;                // 'contact.created', 'consent.granted', 'invitation.sent', etc.
  entityType: string;            // 'contact', 'consent', 'invitation', 'event', 'rsvp'
  entityId: string | null;       // ID of affected entity
  details: string;               // JSON string with action details
  userId: string | null;         // Who performed the action (for future multi-user)
  metadata: string | null;       // JSON string with additional context
}
```

### 3.11 Suppression List

```typescript
interface SuppressionEntry {
  id: string;                    // Unique ID (prefix: sup_)
  address: string;               // Email or phone number
  addressType: 'email' | 'phone';
  reason: string | null;         // Why they were suppressed
  addedAt: string;
  addedBy: string | null;
}
```

**Constraints**:
- Unique constraint on `address`.

## 4. ID Generation

All IDs use nanoid with type prefixes for readability:

| Entity | Prefix | Example |
|--------|--------|---------|
| Contact | `cnt_` | `cnt_7k3j9x2m` |
| ConsentRecord | `cst_` | `cst_4h8n2p1q` |
| ContactGroup | `grp_` | `grp_9w5r3t6v` |
| Audience | `aud_` | `aud_2b6f8k1m` |
| Event | `evt_` | `evt_5c9d3g7h` |
| Invitation | `inv_` | `inv_1e4j7l2n` |
| InvitationRecipient | `irp_` | `irp_8m3q6s9t` |
| RSVP | `rsp_` | `rsp_3f5h8k2p` |
| InvitationTemplate | `tpl_` | `tpl_6w9x2y4z` |
| AuditEntry | `log_` | `log_4a7b1c3d` |
| SuppressionEntry | `sup_` | `sup_9e2f5g8h` |

ID length: 8 characters + prefix. Total entropy: ~46 bits (sufficient for local use).

## 5. Migration Strategy

Database migrations are managed by Drizzle ORM.

```
src/database/migrations/
├── 0001_initial_schema.sql
├── 0002_add_invitation_templates.sql
└── ...
```

Migrations are:
- **Additive**: New tables and columns are added, never removed.
- **Backwards-compatible**: Old clients can still read the database after migration.
- **Idempotent**: Running a migration twice has no effect.
- **Logged**: Each migration run is recorded in a `migrations` table.

## 6. Indexes

```sql
-- Contacts
CREATE INDEX idx_contacts_email ON contacts(email) WHERE email IS NOT NULL;
CREATE INDEX idx_contacts_phone ON contacts(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_contacts_status ON contacts(status);
CREATE INDEX idx_contacts_tags ON contacts(tags);

-- Consent
CREATE INDEX idx_consent_contact ON consent_records(contact_id);
CREATE INDEX idx_consent_channel ON consent_records(channel);
CREATE INDEX idx_consent_status ON consent_records(status);
CREATE UNIQUE INDEX idx_consent_contact_channel ON consent_records(contact_id, channel);

-- Groups
CREATE UNIQUE INDEX idx_groups_name ON contact_groups(name);
CREATE INDEX idx_group_membership_group ON contact_group_memberships(group_id);
CREATE INDEX idx_group_membership_contact ON contact_group_memberships(contact_id);

-- Events
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_start_date ON events(start_date);

-- Invitations
CREATE INDEX idx_invitations_event ON invitations(event_id);
CREATE INDEX idx_invitations_status ON invitations(status);

-- Invitation Recipients
CREATE UNIQUE INDEX idx_inv_recipient ON invitation_recipients(invitation_id, contact_id);
CREATE INDEX idx_inv_recipient_status ON invitation_recipients(status);

-- RSVPs
CREATE UNIQUE INDEX idx_rsvp_event_contact ON rsvps(event_id, contact_id);
CREATE INDEX idx_rsvp_status ON rsvps(status);

-- Audit
CREATE INDEX idx_audit_timestamp ON audit_log(timestamp);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);

-- Suppression
CREATE UNIQUE INDEX idx_suppression_address ON suppression_list(address);
```

## 7. Data Portability

All data can be exported in JSON or CSV format:

```bash
reachflow export contacts --format json
reachflow export consent --format json
reachflow export events --format json
reachflow export invitations --format json
reachflow export rsvps --format json
reachflow export all --output backup/
```

Export format includes all entity fields plus metadata:

```json
{
  "version": "1.0.0",
  "exportedAt": "2026-12-23T10:00:00Z",
  "entities": {
    "contacts": [...],
    "consent_records": [...],
    "events": [...],
    "invitations": [...],
    "rsvps": [...]
  }
}
```

---

*This data model will evolve as implementation progresses. The key design decisions are: consent as a separate entity, string IDs with type prefixes, and additive-only migrations.*
