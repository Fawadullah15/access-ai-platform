# 12 — Frontend Architecture & UX Design

## 1. Frontend Design System & Philosophy

AccessAI is engineered for diverse users across Pakistan. The interface must be:
- **Clean and Intuitive:** Eliminates bureaucratic clutter, presenting key information (deadlines, providers, eligibility) with high visual clarity.
- **Bi-Directional by Default:** Full support for Right-to-Left (RTL) reading for Urdu and Pashto, alongside Left-to-Right (LTR) for English.
- **Mobile-First Responsive:** Over 85% of traffic in Pakistan originates on mobile devices; every layout is optimized for 360px–420px viewports with zero horizontal overflow.
- **Voice-Accessible:** Floating voice interaction accessible across all views.

---

## 2. Component Hierarchy & Directory Architecture

```
frontend/src/
├── components/
│   ├── common/
│   │   ├── Navbar.tsx             # Responsive header with LanguagePicker & Auth Menu
│   │   ├── LanguagePicker.tsx     # Instant switcher: English | اردو | پښتو
│   │   ├── VoiceRecorder.tsx      # MediaRecorder mic button with waveform animation
│   │   ├── VerificationBadge.tsx  # Verified provider trust shield
│   │   └── Footer.tsx             # Disclaimers & official source notices
│   ├── opportunities/
│   │   ├── OpportunityCard.tsx    # Card displaying title, provider, deadline, eligibility badge
│   │   ├── OpportunityGrid.tsx    # Responsive grid with skeleton loaders
│   │   ├── EligibilityModal.tsx   # Detailed breakdown of passed/missing/failed criteria
│   │   └── FilterSidebar.tsx      # Faceted search filters (category, province, education)
│   ├── assistant/
│   │   ├── ChatDrawer.tsx         # Slide-out assistant drawer available on every page
│   │   ├── ChatMessage.tsx        # Markdown text renderer with embedded OpportunityCards
│   │   ├── AudioPlayer.tsx        # Voice playback controls for synthesized responses
│   │   └── PromptSuggestions.tsx  # Quick prompt chips in active language
│   └── dashboard/
│       ├── StatsSummary.tsx       # KPI cards (Eligible opportunities, closing soon)
│       └── ApplicationCard.tsx    # Status tracker card with note-taking capability
├── pages/
│   ├── LandingPage.tsx            # Multilingual hero, featured opportunities, live demo
│   ├── LoginPage.tsx              # User login form
│   ├── RegisterPage.tsx           # User registration form
│   ├── OnboardingPage.tsx         # 3-step minimal profile setup wizard
│   ├── DiscoverPage.tsx           # Opportunity catalog & faceted search
│   ├── OpportunityDetailPage.tsx  # Comprehensive details & criteria
│   └── ApplicationsPage.tsx       # Saved & tracked applications
├── contexts/
│   ├── AuthContext.tsx            # JWT session state and user profile
│   └── LanguageContext.tsx        # Active language and RTL/LTR direction controller
└── services/
    ├── api.ts                     # Axios client configured with JWT interceptors
    └── audio.ts                   # MediaRecorder browser audio helpers
```

---

## 3. The Opportunity Card Blueprint

Every opportunity card renders five vital visual elements:

```
+-------------------------------------------------------------------------+
| [🛡️ Verified by KPITB]                              [⏳ Closes in 25d]  |
|                                                                         |
|  KP IT Board Undergraduate IT Scholarship                               |
|  Provider: Government of Khyber Pakhtunkhwa                             |
|                                                                         |
|  [💰 Fully Funded (Tuition + PKR 15,000/mo)]   [🎓 Undergraduate]       |
|                                                                         |
|  +-------------------------------------------------------------------+  |
|  | 🟢 Status: Eligible (All 3 criteria satisfied)                   |  |
|  +-------------------------------------------------------------------+  |
|                                                                         |
|  [ View Requirements ]                      [ Official Application ↗ ]  |
+-------------------------------------------------------------------------+
```

### Dynamic Eligibility Badge States:
- 🟢 **`Eligible`:** Green badge. Displays count of satisfied rules.
- 🟡 **`Potentially Eligible`:** Amber badge. Displays missing profile fields with a one-click "Complete Profile" shortcut.
- 🔴 **`Not Eligible`:** Red badge. Displays respectful explanation of which constraint was not met.
- ⚪ **`Check Eligibility`:** Gray badge. Shown when the user is unauthenticated or has not completed onboarding.

---

## 4. State Management & Data Synchronization

- **Server Cache:** **TanStack Query (React Query v5)** manages server state, stale-while-revalidate caching, and automatic refetching for opportunity lists and search results.
- **Client State:** Lightweight **React Context** handles authentication tokens, language selection, and chat drawer open/close toggling.
- **Audio Stream Handling:** Captured audio blobs are streamed to the backend via standard `multipart/form-data`, and returning synthesized audio is played using the HTML5 `Audio` element without third-party audio player bloat.
