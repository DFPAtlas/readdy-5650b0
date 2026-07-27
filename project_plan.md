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
- `/cookies` — Cookie Policy
- `/support` — Support page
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

### Phase 2: Public Marketing Pages (Home, Features, Pricing)
- Goal: Build complete content for the public-facing marketing pages
- Deliverable: Full homepage, feature pages, pricing page, and demo booking page

### Phase 3: Authentication and Garage Portal
- Goal: Connect Supabase, implement login/signup, and build the garage management dashboard shell
- Deliverable: Working authentication, garage dashboard layout

### Phase 4: Core Garage Features
- Goal: Workshop bookings, customer records, digital job cards
- Deliverable: Working garage management tools

### Phase 5: Advanced Features
- Goal: Parts/stock, supplier communication, AI receptionist, payments, customer portal
- Deliverable: Complete platform

### Phase 6: Polish and Launch
- Goal: Testing, optimisation, and production deployment
- Deliverable: Production-ready platform