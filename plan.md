# Farmax: Empowering Nigerian Farmers - Implementation Plan (State-Based & LocalStorage)

## Scope Summary
Farmax is a comprehensive platform for Nigerian farmer co-operatives. It includes member onboarding (KYC), market price transparency with 2025 crash trend analytics, off-taker connectivity with price-alert matches, a loan portal with a break-even calculator, risk mitigation tools (incident reporter, pest/weed knowledge base), and offline-ready simulated SMS/USSD logs.

To accommodate environments without active backend dependencies, we will build a rich client-side persistence engine utilizing `localStorage` and seed it with highly detailed mock data (e.g., pre-loaded with 15 founding co-operative members, historical prices mapping the 2025 crash of ₦240,000 → ₦80,000, and several active off-taker listings).

**Key Roles & Features:**
- **Farmer Role:** Accesses dashboards, registers as member, lists harvests, tracks loans, uses repayment and break-even calculators, reports conflicts/pest logs, gets simulated USSD/SMS.
- **Co-operative Admin Role:** Reviews/approves/rejects new members, generates CAC/SCUML compliance membership rolls, logs market prices, manages harvest offers.
- **Super Admin (Trustees) Role:** Configures thresholds, views high-level aggregate statistics across secretariats.

## Non-Goals
- Real integration with live SMS gateways or active external payments (mock APIs / testing panels instead).
- Active live database integration (uses `localStorage` so all updates persist directly in the browser).

## Affected Areas
- **Frontend App (`src/App.tsx`):** Routing, multi-view controller with custom states, local persistence sync, and interactive panels.
- **Components (`src/components/*`):** Landing page sections, registration flows, charts (Recharts), calculator engines, reporting logs, USSD/SMS testing playground.
- **Mock Data Engine (`src/lib/mockData.ts`):** Defines standard models, seeds 15 foundation members, price histories (Rice, Cassava, Maize, Yam, Tomatoes), loan terms, and active buy requests.

## Ordered Phases

### Phase 1: High Fidelity Seed Data and Persistence Engine
- **Owner:** `frontend_engineer`
- **Deliverables:**
  - Create `src/lib/mockData.ts` containing interface definitions for Members, PriceData, HarvestVolume, Loans, Incidents, and ChemicalLogs.
  - Seed 15 foundation members representing an active cooperative to satisfy CAC/SCUML rules.
  - Seed historical price data for Nigeria's staple crops demonstrating the 2025 rice crash (₦240k to ₦80k) and current recovery.
  - Setup a simple localStorage wrapper to handle reads and writes.

### Phase 2: Landing Page & Market Price Dashboard
- **Owner:** `frontend_engineer`
- **Deliverables:**
  - Landing Page: Hero, About, Services, Live Price Tracker Preview (using Recharts line chart), Mission, Roadmap, Contact forms.
  - Deep-dive Price Tracker view: Interactive line charts showing 2025 crash, filterable by crop, State, LGA, and submit-price form.

### Phase 3: Registration Flow & Member Directory
- **Owner:** `frontend_engineer`
- **Deliverables:**
  - Multi-step registration wizard: Info, BVN/NIN/ID upload, Farm info (State/LGA/Secretariat), primary crop, and common bond selection.
  - Admin view: Member list approval workspace, membership roll download/export (CSV or Print-friendly formatted page) matching CAC/SCUML criteria.

### Phase 4: Buyer Connectivity & Loan Calculator
- **Owner:** `frontend_engineer`
- **Deliverables:**
  - Harvest Listings: Farmer lists bulk harvest (crop, quantity, minimum acceptable price, location).
  - Off-taker Panel: Buyers view listings and place bulk offers. Simple alert triggers when offer meets threshold.
  - Loan portal: Repayment Breakdown Calculator taking interest rates and calculating the break-even harvest volume needed.

### Phase 5: Risk Mitigation & Low-Tech Simulator
- **Owner:** `frontend_engineer`
- **Deliverables:**
  - Herder-Farmer Conflict Reporter: Geo-tagged incident form logging location, severity, and notes with admin alerts.
  - Pest & Weed Chemical Log: Chemical use ledger, rated 1-5, search and filter community knowledge base.
  - Offline/SMS USSD Simulator widget showing mock incoming SMS text notifications based on local price updates or loan approvals.

### Phase 6: Mobile Polish & Build Validation
- **Owner:** `quick_fix_engineer`
- **Deliverables:**
  - Mobile-responsiveness adjustments with low-end Android layouts in mind (fluid margins, readable typography, clear touch targets).
  - Quick validation checks for all components and CSS assets. Run `validate_build` to guarantee success.

## Execution Handoff

**Plan status:** ready

**Dispatch order:**
1. `frontend_engineer` — Build the core application, seed data, landing, dashboard, onboarding, buyer, loan, and risk pages.
2. `quick_fix_engineer` — UI layout adjustments, mobile responsiveness, typography improvements, and final build validation.

**Per-agent instructions:**

### 1. frontend_engineer
- **Phases:** Phase 1, 2, 3, 4, 5
- **Scope:** Complete implementation of state management, localStorage sync, landing page, dashboard charts, calculators, forms, and simulator workspace. Must run `generate_images_bulk` to get nice agricultural context images first if relevant.
- **Files:** `src/lib/mockData.ts`, `src/App.tsx`, landing layouts, dashboard panels, verification forms, etc.
- **Acceptance criteria:** All requested sections must load correctly, interactive charts, real calculators calculating correct break-even metrics, and persistence in localStorage.

### 2. quick_fix_engineer
- **Phases:** Phase 6
- **Scope:** Polish CSS colors, mobile margins, form inputs, ensure easy tap sizes, optimize for simple browsers, verify no TS errors.
- **Files:** `src/App.tsx`, `src/index.css`
- **Acceptance criteria:** Application builds cleanly and displays optimally on simulated smaller screen sizes.
