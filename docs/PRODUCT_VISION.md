# ReachFlow — Product Vision

> Internal codename: **ReachFlow**
> Status: Phase 1 — Research and Foundation
> Last updated: December 2026

---

## 1. Product Summary

ReachFlow is a CLI-first, npm-distributed contact intelligence and engagement management platform. It begins as a professional command-line tool and is architected to evolve into a full SaaS ecosystem supporting multi-channel invitations, event management, and consent-aware communication.

## 2. Mission Statement

To provide individuals, businesses, and event organisers with a privacy-first, consent-driven tool for managing authorised contacts, building personalised invitations, tracking engagement, and communicating through approved messaging channels — without enabling spam, unauthorised messaging, or privacy violations.

## 3. Core Problem Statement

Current market solutions have significant gaps:

1. **Fragmented tooling**: Contact management, event RSVP, invitation design, and multi-channel messaging are handled by separate, expensive SaaS products that don't integrate well.
2. **Consent opacity**: Most platforms treat consent as a checkbox rather than an architectural constraint. Contacts imported from personal address books are routinely treated as marketing-eligible without verification.
3. **CLI absence**: There is no professional CLI tool that unifies contact management, invitation creation, event/RSVP tracking, and multi-channel communication for power users, developers, and automation pipelines.
4. **Privacy gap**: Small businesses and individual organisers lack a tool that enforces Australian Privacy Act, Spam Act 2003, GDPR-style principles, and GDPR-compliant consent records from the ground up.
5. **Cost barrier**: Enterprise platforms (HubSpot, Brevo, respond.io) charge $50–$500+/month before a user sends a single message. A CLI-first tool with local storage could serve the pre-SaaS stage of a business at zero marginal cost.

## 4. Target Users

### Primary
- **Event organisers** — People running conferences, meetups, weddings, community events who need to manage RSVPs and invitations.
- **Small business owners** — Solo operators and micro-teams who need contact management and outreach without enterprise pricing.
- **Developers and technical users** — People who prefer CLI tools, want to script their workflows, and integrate with CI/CD pipelines.

### Secondary
- **Marketing teams** — Agencies and in-house teams managing multi-channel campaigns.
- **Community managers** — Non-profit organisers, club secretaries, volunteer coordinators.
- **Consultants and freelancers** — Professionals managing client relationships across channels.

## 5. Key Principles

1. **Consent is architecture, not policy** — Unknown consent must never be interpreted as permission. The system enforces consent requirements at the data layer, not just the UI layer.
2. **CLI-first, SaaS-ready** — The CLI is the primary interface in Phase 1. The architecture supports a future web UI and API without rewrites.
3. **Local-first, cloud-optional** — Data lives in a local SQLite database by default. Cloud synchronisation is a future enhancement, not a prerequisite.
4. **No dark patterns** — No hidden bulk messaging, no ambiguous consent, no contact harvesting. Every message sent through the platform must be traceable to an explicit consent record.
5. **Privacy by design** — Contact data is stored locally with file-level encryption. Export and deletion commands are first-class citizens.
6. **Compliance-aware** — Designed with Australian Spam Act 2003, Privacy Act 1988, GDPR, and CAN-SPAM requirements in mind from day one.

## 6. Product Boundary — What ReachFlow Is NOT

- **Not a bulk messaging platform** — ReachFlow will never support unsolicited bulk messaging, cold outreach to non-consented contacts, or spam.
- **Not a WhatsApp scraping tool** — No unofficial WhatsApp Web automation, no group scraping, no number harvesting.
- **Not a CRM replacement** — While it manages contacts, ReachFlow is not intended to replace HubSpot or Salesforce for enterprise sales pipelines. It focuses on invitation, event, and engagement management.
- **Not an email-only tool** — While email is one channel, ReachFlow is designed to be channel-agnostic from the start.

## 7. Long-Term Product Direction

The product will evolve through clearly defined phases:

| Phase | Scope |
|-------|-------|
| Phase 1 | Research and Foundation |
| Phase 2 | CLI Core and Contact Management |
| Phase 3 | Audience and Invitation Engine |
| Phase 4 | Events and RSVP Management |
| Phase 5 | Messaging Integrations (official APIs only) |
| Phase 6 | Campaign Automation and Analytics |
| Phase 7 | SaaS Backend and Cloud Synchronisation |
| Phase 8 | Global Product Expansion |

## 8. Differentiation Thesis

ReachFlow's differentiation rests on three pillars:

1. **CLI-native experience** — No other contact/invitation platform offers a professional, TypeScript-based CLI with local SQLite storage, scriptable workflows, and `npm install -g` distribution.
2. **Consent-as-code** — Consent is modelled as a first-class data entity with audit trails, per-channel permissions, expiration, and withdrawal tracking. This is not a checkbox feature; it's a structural constraint.
3. **Bridge from CLI to SaaS** — The architecture allows users to start with a free, local CLI tool and later connect to a cloud platform for team collaboration, multi-user access, and advanced analytics. This "land and expand" model is distinct from SaaS-first competitors.

## 9. Risks and Open Questions

| Risk | Severity | Mitigation |
|------|----------|------------|
| NPM package name conflict with existing ReachFlow brand | High | Use alternative name; document conflict |
| Unclear market demand for CLI-first contact tool | Medium | Validate with community feedback before building SaaS |
| Regulatory complexity across jurisdictions | Medium | Start with Australian requirements, expand incrementally |
| Channel integration costs and approval processes | Medium | Use official APIs only; budget for provider approval |
| User adoption of CLI vs. expectation of GUI | Medium | Phase 7 addresses this with a web frontend |

## 10. Success Criteria for Phase 1

- Complete market research and competitor analysis
- Define CLI command structure and validate with target users
- Select and document technology stack
- Verify npm package name availability
- Document security and privacy architecture
- Design data model for contacts, consent, audiences, invitations, events
- Create project foundation with build system, tests, and CI configuration
- Identify Phase 2 implementation priorities

---

*This document is a living specification. It will be updated as research findings and implementation decisions are made.*
