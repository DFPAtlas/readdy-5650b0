# GarageFlow — AI Operating System for Independent Garages

## 1. Project Description
GarageFlow is a cloud-based SaaS platform designed for small independent car repair garages in the UK. It serves as "The AI operating system for independent garages," providing practical tools for garage management, workshop bookings, customer records, digital job cards, parts and stock control, supplier communication, AI telephone receptionist, staff mobile tools, manager dashboards, customer repair-history portal, Stripe POS/online payments, quotes and approvals, MOT/service reminders, and simple finance reporting.

**Target users:** Small garage owners, workshop staff, managers, accountants, and customers.
**Core value:** Simplify garage operations with trustworthy, friendly, and practical software that anyone can use — even those who are not highly technical.

## 2. Page Structure
- `/` — Home (public landing)
- `/ai-receptionist` — AI Receptionist feature page
- `/garage-management` — Garage Management feature page
- `/workshop` — Workshop feature page
- `/parts-stock` — Parts and Stock feature page
- `/customer-portal` — Customer Portal feature page
- `/payments` — Payments feature page
- `/pricing` — Pricing page
- `/demo` — Book a Demo page
- `/login` — Garage Login
- `/signup` — Start Free Trial / Sign Up
- `/customer-login` — Customer Login
- `/staff-login` — Staff Login
- `/privacy` — Privacy Policy
- `/terms` — Terms of Service
- `/cookies` — Cookie Policy with working consent manager
- `/support` — Support page
- `/integrations` — Integrations page
- `*` — 404 Not Found

## 3. Core Features
- [ ] Global design system (Prompt 1 — current)
- [ ] Public website shell and shared components (Prompt 1 — current)
- [ ] Public marketing pages with full content (future)
- [ ] Garage login and authentication (future)
- [ ] Garage management dashboard (future)
- [ ] Workshop booking system (future)
- [ ] Customer and vehicle records (future)
- [ ] Digital job cards (future)
- [ ] Parts and stock control (future)
- [ ] Supplier communication (future)
- [ ] AI telephone receptionist (future)
- [ ] Staff mobile tools (future)
- [ ] Manager dashboards (future)
- [ ] Customer repair-history portal (future)
- [ ] Stripe POS and online payments (future)
- [ ] Quotes and approvals (future)
- [ ] MOT and service reminders (future)
- [ ] Simple finance reporting (future)

## 4. Data Model Design
Not applicable in Prompt 1. Will be designed when Supabase is connected in future phases.

## 5. Backend / Third-party Integration Plan
- **Supabase:** Will be needed for authentication, database, and edge functions (future phases)
- **Stripe:** Will be needed for payments and POS (future phases)
- **AI Services:** Will be needed for AI telephone receptionist (future phases)
- None connected in Prompt 1 — using mock data only.

## 6. Development Phase Plan

### Phase 1: Global Design System and Public Website Shell (CURRENT)
- Goal: Establish the visual foundation, reusable component library, shared layout, and placeholder routes
- Deliverable: Complete design system with all components, working navigation, footer, and all placeholder pages

### Phase 2: Public Marketing Pages (Home, Features, Pricing) — COMPLETE
- Goal: Build complete content for the public-facing marketing pages
- Deliverable: Full homepage, feature pages, pricing page, and demo booking page
- Status: Pricing page complete with 4 plans, AI add-ons, comparison table, founding programme, and FAQ. Homepage pricing preview synced. Stripe subscription checkout integrated on pricing cards.

### Phase 2.5: Payment System — COMPLETE
- Goal: Stripe subscription checkout on pricing page and invoice payments in dashboard
- Deliverable: Working Stripe checkout flow for Starter/Workshop/Pro plans, success/cancel pages, dashboard invoice management with payment link generation
- Status: Edge functions deployed (provision-stripe-catalog, create-subscription-checkout, stripe-webhook-handler, create-invoice-payment-link). Database tables created (garageflow_subscriptions, garageflow_invoices). Dashboard invoices page with create/send/mark-paid workflow.

### Phase 3: Core Database and Customer Portal — COMPLETE
- Goal: Create core database tables (garages, users, customers, vehicles, jobs) and build the customer-facing portal
- Deliverable: Full customer portal with vehicles, repair history, invoices with Stripe payment, booking requests, and MOT reminders
- Status: All core tables created with RLS. Customer portal at /portal shows real data from Supabase with 4-tab interface (My Vehicles, Repair History, Invoices, Book Appointment). Payments dashboard at /dashboard/payments with revenue analytics.

### Phase 4: Team Management and Access Control — COMPLETE
- Goal: Secure team management — invite, roles, permissions, and member lifecycle
- Deliverable: Team page at /dashboard/team, invitation flow with Resend emails, role-based access, member management, audit logging
- Status: All 6 edge functions deployed (invite, validate, accept, resend, revoke, manage). Database tables created (garage_members, garage_member_invitations, garage_audit_events) with RLS. Team page with invite modal, member list, search, filters, pending invitations, and member management (suspend, restore, remove, change role). Invitation accept page at /team-invite/:token with new/existing user flows. Team welcome page at /team/welcome. Role-aware placeholder pages (technician, reports). Plan member limits enforced server-side.

### Phase 5: Workshop Diary and Booking System — COMPLETE
- Goal: Workshop bookings, calendar views, customer records, digital job cards
- Deliverable: Full workshop diary with day/week/list views, quick book wizard, booking detail, status transitions, conflict protection, audit events, garage closures, RLS
- Status: 4 edge functions deployed (create, update, cancel, status-transition). Database tables created (workshop_bookings, workshop_booking_events, garage_closures) with RLS. Five new dashboard pages: Workshop Home, Calendar, Bookings List, Booking Detail, Quick Book Wizard. Replaced /dashboard/jobs with /dashboard/workshop. Customers and vehicles tables extended with new fields.

### Phase 6: Digital Job Cards and Technician Workspace — COMPLETE
- Goal: Transform confirmed bookings into full digital job cards with tasks, labour timers, notes, evidence, inspections, and findings
- Deliverable: Complete digital job card system with technician mobile workspace and inspection templates
- Status: 6 edge functions deployed (create-job-card, manage-job-status, manage-job-timer, manage-job-tasks, manage-job-inspections, manage-job-findings). 11 database tables created/extended (jobs extended, job_tasks, job_labour_entries, job_notes, job_attachments, job_status_events, inspection_templates, inspection_template_items, job_inspections, job_inspection_responses, job_findings). RLS on all new tables. 5 new frontend pages: Jobs list at /dashboard/jobs, Job detail at /dashboard/jobs/:jobId, Technician workspace at /dashboard/technician, Technician job view at /dashboard/technician/jobs/:jobId, Inspection templates at /dashboard/inspections/templates. Jobs nav item added to dashboard. Job numbers generated server-side (GF-YYYY-NNNNNN). Labour timers with start/pause/stop, one active per member. Task management with assign/start/block/complete. Notes by type, findings with severity, inspections with templates.

### Phase 7: Quotes and Customer Approval — COMPLETE
- Goal: Build the full quote system — create quotes from job findings, send branded emails, let customers approve or decline securely online
- Deliverable: Quotes list, quote builder, quote detail, customer quote page with token-based security
- Status: 3 edge functions deployed (send-customer-quote, validate-customer-quote, respond-customer-quote). 5 database tables created (quotes, quote_line_items, quote_customer_decisions, quote_access_tokens, quote_events) with RLS. 4 new frontend pages: Quotes list at /dashboard/quotes, Quote builder at /dashboard/quotes/new, Quote detail at /dashboard/quotes/:quoteId, Customer quote page at /quote/:token. Quotes nav item added to dashboard.

### Phase 8: Parts, Stock and Supplier Management — COMPLETE
- Goal: Build parts catalogue, stock tracking, supplier management, purchase orders, and delivery receipt system
- Deliverable: Full parts and stock system with 9 dashboard pages, inventory movements, purchase order lifecycle
- Status: 4 edge functions deployed (manage-parts, manage-stock, manage-purchase-orders, receive-delivery). 10 database tables created/extended (parts, stock_locations, stock_bins, stock_balances, stock_movements, suppliers extended, supplier_parts, job_parts, purchase_orders, purchase_order_lines). RLS on all tables. 9 new frontend pages: Parts Dashboard, Catalogue, Part Detail, Stock Overview, Suppliers List, Supplier Detail, Purchase Orders List, Purchase Order Detail, Deliveries. Parts & Stock nav item added to dashboard.

### Phase 9: Invoicing and Customer Payments — COMPLETE
- Goal: Production-ready invoicing, manual payments, Stripe Connect online payments, credit notes, and customer invoice pages
- Deliverable: Complete invoice lifecycle with VAT, line items, payments, credit notes, Stripe Connect integration, and secure customer-facing invoice page
- Status: 4 edge functions deployed (manage-invoices, garage-stripe-connect, stripe-webhook-garage, validate-invoice-token). 10 database tables created/extended (invoices, invoice_line_items, payments, payment_allocations, credit_notes, credit_note_line_items, invoice_access_tokens, invoice_events, garage_payment_accounts, processed_webhook_events). RLS on all tables. 6 new frontend pages: Invoice list at /dashboard/invoices, Create invoice at /dashboard/invoices/new, Invoice detail at /dashboard/invoices/:invoiceId, Payments at /dashboard/payments, Payment settings at /dashboard/settings/payments, Customer invoice at /invoice/:token. Invoice numbers server-generated (INV-YYYY-NNNNNN). All money in integer minor units. VAT calculated server-side. Stripe Connect onboarding for garage owners. Webhook signature verification with idempotency. Credit notes with reason codes. Payment allocations for partial payments.

### Phase 10: Customer Portal, MOT/Service Reminders & Communications — COMPLETE
- Goal: Secure customer portal with invitation system, MOT/service reminder engine, email/SMS communication centre
- Deliverable: Full customer portal, reminder dashboard with calendar, communication centre with templates, staff settings
- Status: 4 edge functions deployed (manage-portal, manage-reminders, manage-communications, validate-portal-invitation). 10 database tables created (customer_portal_users, customer_portal_invitations, reminder_rules, vehicle_reminder_cycles, communication_templates, communication_queue, communication_deliveries, customer_communication_preferences, communication_suppressions, reminder_runs). Vehicles table extended with MOT/service fields. RLS on all new tables. 7 new frontend pages: Reminders Dashboard, Reminder Calendar, Communications Centre, Communication Templates, Reminder Settings, Communication Settings, Portal Invitation. Customer portal at /portal rebuilt with 5-tab interface (Vehicles, Bookings, Quotes, Invoices, Preferences). Reminders and Communications nav items added to dashboard.

### Phase 11: AI Receptionist — COMPLETE
- Goal: Build the AI receptionist add-on with call handling, booking assistant, knowledge base, simulator, and escalation management
- Deliverable: Full receptionist dashboard, call history, knowledge base, test simulator, settings, and entitlement management
- Status: 3 edge functions deployed (manage-receptionist, receptionist-webhook, receptionist-simulator). 11 database tables created (garage_entitlements, ai_receptionist_settings, garage_phone_numbers, call_sessions, call_events, call_transcript_segments, call_recordings, receptionist_actions, receptionist_escalations, ai_usage_ledger, receptionist_knowledge_entries). RLS on all tables. 8 new frontend pages: Receptionist Dashboard at /dashboard/receptionist, Call History at /dashboard/receptionist/calls, Call Detail at /dashboard/receptionist/calls/:callId, Knowledge Base at /dashboard/receptionist/knowledge, Escalations at /dashboard/receptionist/actions, Test Simulator at /dashboard/receptionist/test, Settings at /dashboard/settings/receptionist, Admin Entitlements at /admin/garage-entitlements. Receptionist nav item added to dashboard. 14-day trial entitlement system. Operating modes: off, out-of-hours, overflow, always-answer, message-only, booking-request, controlled-auto-booking. Webhook handler for telephony events with idempotency.

### Phase 12: Stripe Subscriptions, Plan Enforcement & Billing Portal — COMPLETE
- Goal: Production-ready SaaS subscription billing with Stripe, plan enforcement, and billing management
- Deliverable: Complete billing system with Stripe Checkout, Customer Portal, webhook processing, admin centre, and plan limit enforcement
- Status: 4 edge functions deployed (manage-platform-billing, create-platform-subscription-checkout, create-platform-customer-portal, stripe-platform-billing-webhook). 11 database tables created (billing_plans, billing_prices, plan_features, addon_products, garage_billing_customers, garage_subscriptions, garage_subscription_items, platform_billing_invoices, billing_checkout_sessions, billing_webhook_events, billing_audit_events) with RLS. Plans seeded from approved pricing page data (Starter £49, Workshop £99, Pro £149, Network £199) with feature flags. 10 new frontend pages: Billing Settings at /dashboard/settings/billing, Change Plan at /dashboard/settings/billing/change-plan, Billing Invoices at /dashboard/settings/billing/invoices, Checkout Success/Cancelled at /billing/checkout/*, Reactivation at /billing/reactivate, Admin Billing Dashboard at /admin/billing, Garage Billing Detail at /admin/billing/garages/:garageId, Plan Management at /admin/billing/plans, Webhook Events at /admin/billing/events. Billing nav item added to dashboard. Access status mapping: trial_access → full_access → payment_attention → restricted_read_only → suspended → ended. AI Receptionist add-on linked to entitlement system. Separate platform billing from garage customer payments. Stripe Customer Portal for payment method management.

### Phase 13: Reporting, Business Analytics & Accounting Exports — COMPLETE
- Goal: Production-ready reporting centre with real GarageFlow data, server-side queries, and accounting exports
- Deliverable: Full reporting hub with 10 detailed report types, accounting exports, saved report bookmarks, and data quality centre
- Status: 2 edge functions deployed (manage-reports, manage-report-exports). 5 database tables created (saved_reports, report_export_jobs, report_export_downloads, report_snapshots, data_quality_issues) with RLS. 13 new frontend pages: Reports Home at /dashboard/reports (rebuilt), Financial Performance at /dashboard/reports/financial, VAT Summary at /dashboard/reports/vat, Workshop Performance at /dashboard/reports/workshop, Technician Productivity at /dashboard/reports/technicians, Quote Conversion at /dashboard/reports/quotes, Customer Insights at /dashboard/reports/customers, Stock & Parts at /dashboard/reports/stock, Reminder Performance at /dashboard/reports/reminders, AI Receptionist at /dashboard/reports/receptionist, Accounting Exports at /dashboard/reports/exports, Saved Reports at /dashboard/reports/saved, Reporting Settings & Data Quality at /dashboard/settings/reporting. Reports nav item added to dashboard. New types file at src/types/reports.ts. Summary cards with period comparison, date presets, drill-down tables on all reports. CSV export support for sales invoices, payments, VAT, customers, and suppliers. Data quality issue tracking with resolve workflow. VAT disclaimer for non-registered garages. Separate invoice-date vs payment-date figures. Workshop utilisation calculation. Quote conversion rate definition displayed. Technician disclaimer.

### Phase 14: Network Plan, Multi-Location Management & Stock Transfers — COMPLETE
- Goal: Build the Network plan for garage groups operating multiple locations with cross-location search, referrals, stock transfers, consolidated reporting, and location management
- Deliverable: Full network dashboard, 14 frontend pages, location wizard, customer/vehicle linking, referrals, stock transfers, admin centre
- Status: 2 edge functions deployed (manage-network, network-stock-transfer). 13 database tables created (garage_organisations, organisation_locations, organisation_memberships, organisation_member_locations, organisation_invitations, organisation_audit_events, organisation_customer_links, organisation_customer_members, organisation_vehicle_links, organisation_vehicle_members, location_referrals, stock_transfers, stock_transfer_items) with RLS. 14 new frontend pages: Network Dashboard at /network, Locations at /network/locations, Location Wizard at /network/locations/new, Location Detail at /network/locations/:locationId, Team at /network/team, Customer Search at /network/customers, Vehicle Search at /network/vehicles, Network Diary at /network/diary, Stock Overview at /network/stock, Stock Transfers at /network/transfers, Reports at /network/reports, Settings at /network/settings, Admin Networks at /admin/networks, Admin Network Detail at /admin/networks/:organisationId. New types file at src/types/network.ts. Network nav item added to dashboard sidebar. Organisation roles: network_owner, network_admin, regional_manager, location_manager, network_accountant, location_staff. Referral statuses: draft → sent → accepted/declined → booking_requested → booked → completed. Stock transfer statuses: draft → requested → approved/rejected → dispatched → partially_received/received. Customer and vehicle linking with multi-location search. Location switcher foundation in dataClient. Admin centre for creating organisations and attaching/detaching locations.

### Phase 15: Fleet & Trade Account Management — COMPLETE
- Goal: Build fleet account management with portal access, defect reporting, work authorisation, statements, and multi-location support
- Deliverable: Full fleet management centre with 21 frontend pages, fleet portal, authorisation workflow, defect tracking, statement generation
- Status: 2 edge functions deployed (manage-fleet, fleet-portal). 13 database tables created. 21 new frontend pages. Fleets nav item added to dashboard.

### Phase 16: Accounting Integration Foundation & Xero Sync — COMPLETE
- Goal: Build a secure accounting-integration framework and implement Xero as the first live provider with QuickBooks Online and Sage shown as disabled future connectors
- Deliverable: Full accounting integration centre with 10 frontend pages, Xero OAuth flow, account/tax mapping, sync centre, reconciliation, admin health monitoring
- Status: 2 edge functions deployed (manage-accounting, accounting-xero-oauth). 7 database tables created (accounting_connections, accounting_oauth_states, accounting_mappings, accounting_contact_links, accounting_record_links, accounting_sync_jobs, accounting_sync_items) with RLS. 10 new frontend pages: Integrations Hub at /dashboard/settings/integrations, Xero Detail at /dashboard/settings/integrations/xero, Xero Connect at /dashboard/settings/integrations/xero/connect, Account Mapping at /dashboard/settings/integrations/xero/mapping, Sync History at /dashboard/settings/integrations/xero/history, Historical Import at /dashboard/settings/integrations/xero/import, Sync Centre at /dashboard/accounting-sync, Sync Detail at /dashboard/accounting-sync/:syncId, Admin Integrations at /admin/integrations, Admin Health at /admin/integrations/health. Integrations nav item added to dashboard. New types file at src/types/accounting.ts. Provider-neutral adapter pattern with Xero as live, QuickBooks + Sage as disabled placeholders. OAuth flow with state validation, server-side token storage. Required account/tax rate mappings before sync enabled. Sync eligibility rules for issued invoices, credit notes and payments. Contact matching with manual, exact ID, and auto-created methods. Sync centre with status filters, retry/skip actions. Historical sync with date range. Admin health dashboard. Full RLS enforcing owner/accountant write, manager read, staff no access.

### Phase 17: Workshop Health, Safety & Compliance Records — COMPLETE
- Goal: Build a practical workshop health-and-safety management system for UK garages including risk assessments, COSHH, equipment register, inspections, incidents, training and corrective actions
- Deliverable: Full safety dashboard with 15 frontend pages, 26 database tables, RLS policies, and comprehensive management workflows
- Status: 1 edge function deployed (manage-safety). 26 database tables created (risk_assessments, risk_assessment_hazards, coshh_substances, coshh_assessments, coshh_assessment_versions, coshh_location_assignments, coshh_review_events, workshop_equipment, equipment_inspections, equipment_inspection_items, daily_workshop_checks, daily_check_items, training_types, staff_training_records, equipment_authorisations, safety_incidents, safety_incident_people, safety_incident_events, safety_incident_evidence, safety_actions, safety_documents, safety_staff_acknowledgements, emergency_info, safety_audit_events, safety_checklist_templates, safety_checklist_template_items) with RLS. 15 new frontend pages: Safety Dashboard at /dashboard/safety, Risk Assessments at /dashboard/safety/risk-assessments, Risk Assessment Detail at /dashboard/safety/risk-assessments/:assessmentId, COSHH Register at /dashboard/safety/coshh, COSHH Detail at /dashboard/safety/coshh/:substanceId, Equipment Register at /dashboard/safety/equipment, Equipment Detail at /dashboard/safety/equipment/:equipmentId, Inspections at /dashboard/safety/inspections, Incidents at /dashboard/safety/incidents, Incident Detail at /dashboard/safety/incidents/:incidentId, Corrective Actions at /dashboard/safety/actions, Training Records at /dashboard/safety/training, Emergency Info at /dashboard/safety/emergency, Safety Documents at /dashboard/safety/documents, Safety Settings at /dashboard/settings/safety. New types file at src/types/safety.ts. Safety nav item added to dashboard sidebar. Risk matrix with configurable likelihood/severity scoring. Immutable published assessments with versioning. COSHH register with SDS tracking. Equipment register with status management (available→isolated→return-to-service). Inspection types: pre-use, internal, preventive maintenance, service, statutory examination, repair, return-to-service. Incident reporting with RIDDOR review workflow (not automatic submission). Corrective actions shared across all safety modules. Staff training records with verification workflow. Emergency information page with role-controlled access. Document control with publish and staff acknowledgement. Daily workshop opening/closing checklists. Important disclaimers displayed throughout — GarageFlow does not guarantee legal compliance or substitute statutory examinations.

### Phase 18: Operational Monitoring, Backups & Incident Response — COMPLETE
- Goal: Build platform operations control centre for monitoring, incident management, backups, restore drills, maintenance, and provider kill switches
- Deliverable: Full operations dashboard with 10 frontend pages, 9 database tables, RLS policies, edge function, and public status page
- Status: 1 edge function deployed (manage-operations). 9 database tables created (service_components, service_health_checks, platform_incidents, incident_updates, maintenance_windows, restore_drills, operational_runbooks, provider_kill_switches, operational_audit_events) plus backup_records extended with RLS. 10 new frontend pages: Operations Dashboard at /admin/operations, Service Health at /admin/operations/health, Incidents at /admin/operations/incidents, Incident Detail at /admin/operations/incidents/:id, Backups at /admin/operations/backups, Background Jobs at /admin/operations/jobs, Maintenance at /admin/operations/maintenance, Runbooks at /admin/operations/runbooks, Provider Kill Switches at /admin/operations/providers, Public Status Page at /status. New types file at src/types/operations.ts. All admin routes restricted to owner role. Public status page accessible without authentication. Comprehensive mock data for offline development.

### Phase 19: Cookie Consent Manager & Policy — COMPLETE
- Goal: Build a complete UK-compliant Cookie Policy with working consent banner, preference centre, central technology registry, and runtime enforcement
- Deliverable: Full /cookies policy page, consent banner, preferences modal, consent context/hook, technology registry, footer Cookie Settings button
- Status: Central registry at src/data/cookieRegistry.ts with 7 verified technology entries. Consent service at src/hooks/useConsent.tsx with localStorage persistence, 6-month review, version tracking, fail-closed. Banner component at src/components/feature/CookieBanner.tsx with equal-prominence Accept/Reject. Preferences modal at src/components/feature/CookiePreferencesModal.tsx with category toggles, expandable details, live regions. Policy page at /cookies replaces placeholder with 12-section notice, filterable technology inventory table, TOC. Footer updated with working Cookie Settings button. ConsentProvider integrated into App.tsx. No analytics, marketing, chat widgets or tracking pixels found. Audit: 5 necessary (Supabase auth storage + cookies, Font Awesome CDN, Remix Icon CDN, consent preference storage), 2 preference (Google Fonts CSS + font files from Google). No optional technologies require explicit UK GDPR consent at this stage — the banner is shown with honest preference category for fonts.

### Phase 7R: Fleet & Trade Account Enhancements — COMPLETE
- Goal: Extend the Phase 15 fleet system with production credit control, cost centres, authorisation rules, fleet purchase orders, canonical statement generation and a dedicated contacts/authorisers workspace
- Deliverable: 3 new tables (`fleet_cost_centres`, `fleet_authorisation_rules`, `fleet_purchase_orders`), new account/vehicle/invoice columns (`credit_limit_minor`, `default_cost_centre_id`, `xero_contact_id`, `primary_contact_id`, `cost_centre_id`, `fleet_account_id`), server-side credit control + hold overrides with audit, real statement line items, fleet reporting, dedicated contacts page and workspace panels
- Status: Edge function `manage-fleet` extended (35 actions), RLS on all new tables, contacts route `/dashboard/fleets/:fleetId/contacts` added. Reuses existing `fleet_accounts`, `fleet_contacts`, `fleet_vehicles`, `fleet_statements`, `payment_allocations`, portal, invoice/payment/credit-note/refund systems. No duplicate financial ledgers created.

### Phase 7S: Technician Mobile Workspace, Digital Inspections & Time Tracking — COMPLETE
- Goal: Build a production-ready mobile-first technician workspace with digital vehicle inspections, evidence media, server-side time tracking with correction approvals, and parts usage — reusing the existing job/inspection/labour/parts systems
- Deliverable: 4 new tables (`inspection_template_sections`, `inspection_media`, `time_correction_requests`, `inspection_estimate_links`), new columns on `job_inspections`/`job_inspection_responses`/`job_labour_entries`/`inspection_template_items`, a private `inspection-media` storage bucket with policies, one edge function (`manage-tech-workspace`, ~20 actions), a mobile-first `TechLayout`, and 6 new routes
- Status: `/tech` (home), `/tech/jobs`, `/tech/jobs/:id` (job workspace), `/tech/jobs/:id/inspection` (digital inspection with condition states + media + estimate conversion), `/tech/jobs/:id/time` (timer + correction request/approve), `/tech/history`. Reuses existing `inspection_templates`, `inspection_template_items`, `job_inspections`, `job_inspection_responses`, `job_findings`, `job_labour_entries`, `job_status_events`, `job_parts`, `stock_movements`, and the existing job/estimate systems. No duplicate job, vehicle or checklist records. Status transitions validated server-side; timers persist server-side with single-active-timer enforcement; inspections take immutable completion snapshots; media is tenant-scoped and signed; findings convert to draft estimate lines requiring staff review.

### Phase 7T: GDPR, Privacy & Data-Retention Controls — COMPLETE
- Goal: Build production-ready UK privacy, data-rights and retention controls — data inventory, data-rights request workflow, identity verification, secure exports, rectification, erasure/anonymisation, retention schedule, consent/preference ledger, privacy incidents and controlled tenant closure
- Deliverable: 15 new `gf_*` tables (`gf_privacy_data_map`, `gf_privacy_requests`, `gf_privacy_request_records`, `gf_privacy_exports`, `gf_identity_evidence`, `gf_privacy_rectifications`, `gf_erasure_reviews`, `gf_deletion_manifests`, `gf_retention_rules`, `gf_retention_holds`, `gf_retention_runs`, `gf_consent_events`, `gf_privacy_policy_versions`, `gf_privacy_incidents`, `gf_tenant_closures`), two private storage buckets (`privacy-exports`, `identity-evidence`), one edge function (`manage-privacy`, ~40 actions), and 8 admin routes
- Status: `/admin/privacy` (dashboard), `/admin/privacy/data-map`, `/admin/privacy/requests`, `/admin/privacy/requests/:id`, `/admin/privacy/retention`, `/admin/privacy/consent`, `/admin/privacy/incidents`, `/admin/privacy/incidents/:id`. Reuses `garage_audit_events` for audit and `customer_communication_preferences` for consent. The generic `privacy_requests`/`retention_holds` tables in the schema belong to other products (Wedding / Both Sides) and are not reused. Identity evidence and exports stay private with tenant-scoped paths and expiring signed URLs. All AI-free; all destructive actions (erasure, retention execution, tenant closure) require owner role. Automated deletion is off by default until an owner activates a rule. Erasure anonymises personal identity rather than hard-deleting canonical financial/operational records.

### Phase 7U: Full-System Audit, Launch Hardening & Production Handover — COMPLETE (CONDITIONAL GO)
- Goal: Verify and correct production-readiness across routes, RLS, auth, storage, edge functions, billing, integrations, financials, and handover — no new feature work
- Status: Security audit found and fixed a critical tenant-isolation flaw. `user_garage_id()` (SECURITY DEFINER) read user-editable `auth.users.raw_user_meta_data->>'garage_id'` and was referenced by 38 RLS policies — rewritten to read canonical `garage_members` with a safe `search_path` and `PUBLIC`-revoked execution. Core tenant tables (`customers`, `jobs`, `vehicles`, `users`, `garages`, `garageflow_invoices`) carried permissive `qual=true` policies (cross-tenant reads) — now tenant-scoped to active `garage_members`. 13 tables had RLS disabled with `anon` grants (`accounting_reconciliation_issues`, `accounting_sync_attempts`, `delivery_discrepancies`, `garage_announcement_reads`, `garage_announcements`, `garage_success_milestones`, `goods_receipt_items`, `goods_receipts`, `inventory_count_items`, `inventory_counts`, `release_evidence_files`, `supplier_returns`, `user_help_progress`) — RLS enabled. `product_feedback` cross-tenant read/update scoped. Auth profile lookup fixed (`garage_members.user_id`, was wrongly `auth_user_id`). Fixed a latent build error in the privacy request detail page (`addToast` referenced but undefined in `ExportsTab`). Verdict: CONDITIONAL GO — remaining HIGH issues (platform-ops tables with broad authenticated reads, `/admin/*` gated to garage-owner rather than a true platform-admin role, no automated test suite, no env template, shared Supabase project across multiple products) must be resolved before an unconditional GO.

### Deferred to Later Phases
- Live QuickBooks Online integration
- Live Sage integration
- HMRC VAT filing
- Payroll
- Purchase-bill sync
- Expense management
- Bank feeds and reconciliation
- Two-way invoice editing
- Importing external invoices
- Automatic chart-of-accounts creation
- Franchise royalty billing
- Automatic Network contract pricing
- Cross-company VAT consolidation
- Centralised payroll
- Shared customer credit balances
- Moving issued invoices between locations
- Shared Stripe connected accounts
- White-label reseller accounts
- Fleet customer contracts
- Direct accounting integrations (Xero/QuickBooks/Sage HMRC submission)