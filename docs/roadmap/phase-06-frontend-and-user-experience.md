# Roadmap Phase 06: Frontend & User Experience

## 1. Objective
Build the responsive React 19 + TypeScript + Vite web application using Tailwind CSS and shadcn/ui. Implement seamless Right-to-Left (RTL) for Urdu and Pashto, user onboarding, faceted search and discovery, interactive eligibility modals, the AI assistant chat drawer, and the saved applications tracker.

---

## 2. Prerequisites
- Backend API running locally with Phases 01–05 complete.
- Node.js v20+ and npm installed.

---

## 3. Repository Areas to Inspect
- `docs/12-FRONTEND-AND-UX.md` — Component hierarchy, design system, and RTL styling.
- `docs/07-API-DOCUMENTATION.md` — API payload contracts.
- `frontend/` — Target frontend directory.

---

## 4. Exact Tasks

### Task 4.1: Project Scaffolding & Design System Setup
- Initialize Vite project: React 19 + TypeScript in `frontend/`.
- Install dependencies:
  - `@tanstack/react-query`, `axios`, `lucide-react`, `clsx`, `tailwind-merge`
  - Tailwind CSS with RTL plugin (`tailwindcss-rtl`)
  - Google Fonts: `Noto Nastaliq Urdu`, `Noto Sans Arabic`, `Inter`.
- Configure `LanguageContext` with bidirectional controller (`dir="rtl"` / `dir="ltr"`).

### Task 4.2: Authentication & Onboarding Views
- Build `LoginPage.tsx` and `RegisterPage.tsx`.
- Build `OnboardingWizard.tsx`: 3-step progressive modal to capture education level, province, and preferred language.
- Implement `AuthContext.tsx` with JWT persistence.

### Task 4.3: Opportunity Catalog & Faceted Search Page
- Build `DiscoverPage.tsx`:
  - Debounced search bar.
  - Category selector tabs (`Scholarships`, `Jobs`, `Internships`, `Vocational`, `Aid`).
  - Province and education level filter drawer.
- Build `OpportunityCard.tsx`:
  - Renders provider, deadline countdown badge, funding tag, verified shield, and eligibility badge (🟢 `Eligible`, 🟡 `Potentially Eligible`, 🔴 `Ineligible`).

### Task 4.4: Eligibility Modal
- Build `EligibilityModal.tsx`:
  - Displays passed criteria with green checks.
  - Displays missing profile items with "Update Profile" shortcuts.
  - Explains disqualification reasons clearly and respectfully.

### Task 4.5: AI Assistant Drawer
- Build `ChatDrawer.tsx`:
  - Floating action button (FAB) visible across all views.
  - Conversational message thread rendering Markdown.
  - Embedded `OpportunityCard` previews inside the chat stream.
  - Quick prompt chips in current language.

### Task 4.6: Saved Opportunities & Application Tracker
- Implement `saved_opportunities` and `applications` backend API routes:
  - `POST /api/v1/opportunities/{id}/save`
  - `GET /api/v1/applications`
  - `PATCH /api/v1/applications/{id}/status`
- Build `ApplicationsPage.tsx`:
  - Kanban / status list (`Draft`, `Preparing`, `Submitted`).

---

## 5. Expected Files and Changes

```
frontend/
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.tsx
│   │   │   ├── LanguagePicker.tsx
│   │   │   └── VerificationBadge.tsx
│   │   ├── opportunities/
│   │   │   ├── OpportunityCard.tsx
│   │   │   ├── OpportunityGrid.tsx
│   │   │   ├── EligibilityModal.tsx
│   │   │   └── FilterSidebar.tsx
│   │   ├── assistant/
│   │   │   ├── ChatDrawer.tsx
│   │   │   └── ChatMessage.tsx
│   │   └── dashboard/
│   │       └── ApplicationCard.tsx
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── OnboardingPage.tsx
│   │   ├── DiscoverPage.tsx
│   │   ├── OpportunityDetailPage.tsx
│   │   └── ApplicationsPage.tsx
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   └── LanguageContext.tsx
│   └── services/
│       └── api.ts
```

---

## 6. Database Changes
- Creates `saved_opportunities` and `applications` tables via Alembic migration (`005_create_saved_and_applications.py`).

---

## 7. API Changes
- Adds endpoints in `backend/app/api/v1/applications.py` for bookmarking and status tracking.

---

## 8. Frontend Changes
- Complete frontend UI application constructed.

---

## 9. Security Requirements
- JWT stored in secure storage; sent via Bearer headers on API requests.
- No sensitive API keys bundled in client code.
- Outbound official application links open with `rel="noopener noreferrer"` and visual outbound indicator.

---

## 10. Unit and Integration Tests
- Frontend component tests (Vitest / React Testing Library):
  - `test_language_switch_toggles_rtl`
  - `test_opportunity_card_renders_eligibility_badge`
  - `test_eligibility_modal_displays_missing_fields`
- API integration test: `test_save_and_track_application.py`.

---

## 11. Manual Verification Steps
1. Open web application at `http://localhost:5173`.
2. Switch language to Urdu (اردو) and Pashto (پښتو); confirm RTL layout and font cascade.
3. Search for "KP IT Board"; click "Check Eligibility"; verify modal displays accurate rule breakdown.
4. Click "Ask AI Assistant"; send a question; verify streaming answer with embedded cards.

---

## 12. Acceptance Criteria
- [ ] UI renders cleanly on mobile viewports (375px) without horizontal scroll.
- [ ] Instant bidirectional switching between English (LTR) and Pashto/Urdu (RTL).
- [ ] Eligibility modal accurately presents backend rule evaluation results.
- [ ] Applications can be bookmarked and tracked in "My Applications".

---

## 13. Definition of Done
- `npm run build` succeeds with zero TypeScript errors.
- Web application fully connected to backend APIs.
- User journey from landing to official application verified.

---

## 14. Dependencies for the Next Phase
- Phase 07 (Multilingual Voice) adds audio recording and playback components to this frontend.
