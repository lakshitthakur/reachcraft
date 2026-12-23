# ReachFlow — Roadmap

> Last updated: December 2026

---

## Phase 1 — Research and Foundation ✅ (Current)

**Objective**: Establish product and technical foundation.

**Deliverables**:
- [x] Market research and competitor analysis
- [x] CLI specification and command structure
- [x] Technical architecture and stack selection
- [x] Data model design
- [x] Security and privacy architecture
- [x] npm distribution plan and naming investigation
- [x] Project structure and configuration
- [ ] Phase 1 completion report

**Exit criteria**: All documentation complete, project structure initialised, build system working.

---

## Phase 2 — CLI Core and Contact Management

**Objective**: Build the CLI foundation and implement contact CRUD, import, and cleaning.

**Deliverables**:
- [ ] Commander.js program setup with help, version, and error handling
- [ ] `reachflow init` — workspace initialisation
- [ ] SQLite database setup with Drizzle ORM and initial migrations
- [ ] `reachflow contacts add` — interactive contact creation
- [ ] `reachflow contacts list` — contact listing with filtering and search
- [ ] `reachflow contacts get <id>` — contact details
- [ ] `reachflow contacts update <id>` — contact editing
- [ ] `reachflow contacts remove <id>` — contact deletion
- [ ] `reachflow contacts import` — CSV, JSON, vCard import
- [ ] `reachflow contacts clean` — data validation and cleaning
- [ ] `reachflow contacts deduplicate` — duplicate detection and merging
- [ ] `reachflow contacts groups` — group management
- [ ] `reachflow config` — configuration management
- [ ] `reachflow doctor` — diagnostic checks
- [ ] `reachflow export` / `reachflow import` — data portability
- [ ] Output formatting (table, JSON, CSV)
- [ ] Interactive prompts for complex commands
- [ ] Unit tests for contact service, validation, deduplication
- [ ] Integration tests for database operations
- [ ] README.md with installation and usage instructions

**Exit criteria**: Users can install the CLI, initialise a workspace, import contacts, manage groups, and export data.

---

## Phase 3 — Audience and Invitation Engine

**Objective**: Implement audience segmentation and invitation creation/sending framework.

**Deliverables**:
- [ ] `reachflow audiences create/list/get/update/delete` — audience management
- [ ] Audience rule engine (group, tag, channel, consent-based filtering)
- [ ] Audience preview (show matching contacts before sending)
- [ ] `reachflow invitations create` — invitation creation
- [ ] `reachflow invitations templates` — template management
- [ ] `reachflow invitations list/get/status` — invitation management
- [ ] `reachflow invitations send --dry-run` — dry-run sending
- [ ] Consent enforcement at send time
- [ ] Bulk operation confirmation and safety guards
- [ ] Invitation recipient tracking

**Exit criteria**: Users can create audiences, build invitations from templates, preview recipients, and run dry-run sends with consent enforcement.

---

## Phase 4 — Events and RSVP Management

**Objective**: Implement event creation and RSVP tracking.

**Deliverables**:
- [ ] `reachflow events create/list/get/update/cancel` — event management
- [ ] `reachflow invitations send` — send invitations linked to events
- [ ] `reachflow rsvp list/summary` — RSVP tracking
- [ ] `reachflow rsvp remind` — send reminders to non-respondents
- [ ] `reachflow rsvp export` — export RSVP data
- [ ] `reachflow events capacity` — capacity/attendance overview
- [ ] RSVP response recording
- [ ] Unit and integration tests

**Exit criteria**: Users can create events, send invitations, track RSVPs, and send reminders.

---

## Phase 5 — Messaging Integrations

**Objective**: Connect to official messaging APIs for actual message delivery.

**Deliverables**:
- [ ] `reachflow channels setup` — channel configuration
- [ ] `reachflow channels test` — connectivity testing
- [ ] Email channel (SMTP or SendGrid API)
- [ ] SMS channel (Twilio API)
- [ ] WhatsApp channel (Twilio WhatsApp or Meta Cloud API)
- [ ] Telegram channel (Bot API)
- [ ] `reachflow invitations send` — actual message delivery
- [ ] Delivery status tracking
- [ ] Bounce/failure handling
- [ ] Rate limiting
- [ ] Channel-specific consent enforcement

**Exit criteria**: Users can send invitations via email, SMS, WhatsApp, and Telegram through official APIs with full consent enforcement.

---

## Phase 6 — Campaign Automation and Analytics

**Objective**: Add campaign management, automation, and engagement tracking.

**Deliverables**:
- [ ] Campaign entity (series of invitations)
- [ ] Scheduled sending
- [ ] Engagement tracking (opens, clicks, replies)
- [ ] Campaign analytics dashboard (CLI output)
- [ ] A/B testing for invitation content
- [ ] Automated follow-up sequences
- [ ] Reporting and export

**Exit criteria**: Users can create multi-step campaigns, schedule sends, and view engagement analytics.

---

## Phase 7 — SaaS Backend and Cloud Synchronisation

**Objective**: Build the cloud platform for team collaboration and advanced features.

**Deliverables**:
- [ ] FastAPI backend with PostgreSQL
- [ ] REST API for CLI-to-cloud communication
- [ ] Authentication (API keys, OAuth2 device flow)
- [ ] CLI cloud sync commands (`reachflow sync`)
- [ ] Multi-tenancy
- [ ] React + TypeScript web frontend
- [ ] Redis for background jobs
- [ ] Background workers for message delivery
- [ ] Web dashboard for contact management
- [ ] Team collaboration features

**Exit criteria**: Users can connect their CLI to a cloud account, sync data, and collaborate with team members via web UI.

---

## Phase 8 — Global Product Expansion

**Objective**: Scale the platform for international use and advanced features.

**Deliverables**:
- [ ] Multi-language support (i18n)
- [ ] Additional messaging channels (Instagram, Messenger, LINE, Viber)
- [ ] Advanced analytics and reporting
- [ ] API marketplace (webhooks, integrations)
- [ ] White-label options
- [ ] Enterprise features (SSO, audit logs, data residency)
- [ ] Mobile app (React Native or similar)

**Exit criteria**: Platform supports global operations with multiple languages, channels, and enterprise features.

---

## Risk Register

| Risk | Phase | Impact | Mitigation |
|------|-------|--------|------------|
| No market demand for CLI tool | 2-3 | High | Validate with community; pivot to web-first if needed |
| npm name conflict | 2 | Medium | Use `reachcraft` or alternative |
| better-sqlite3 portability | 2 | Medium | Consider WASM alternative if issues arise |
| WhatsApp API approval delays | 5 | High | Start approval process early; use Twilio as intermediary |
| Email deliverability | 5 | High | Use established ESP (SendGrid); document SPF/DKIM/DMARC |
| Regulatory changes | All | Medium | Monitor ACMA, GDPR updates; adapt consent model |
| Competitor adds CLI features | Any | Low | Unlikely; maintain speed advantage |

---

*This roadmap is a planning document. Timelines will be set after Phase 1 completion and Phase 2 scope confirmation.*
