# Frontend Implementation Plan — LinkedIn AI Studio

## Project Review Summary

### Current State
The project has **excellent documentation** — 12 detailed docs covering PRD, roadmap, architecture, technical spec, data model, API spec, AI strategy, LinkedIn integration, UX design, implementation plan, security, and testing. The **backend (NestJS)** is scaffolded with all 13 modules wired into `AppModule`, Prisma configured, and Swagger docs enabled. The **frontend is a placeholder** — folder structure exists with `.gitkeep` files but **no Next.js app has been scaffolded yet**.

### Architecture Alignment
The documented stack — **Next.js + shadcn/ui + Tailwind CSS + Axios + TipTap + React Hook Form + Zod** — is solid and well-suited. The backend already serves on `localhost:5000/api` with CORS enabled for localhost origins.

---

## Design Mockups

Below are high-fidelity mockups for every major screen, with my design suggestions noted after each.

### 1. Dashboard

![Dashboard — Main command center with stats overview, recent drafts, and upcoming posts](C:\Users\anups\.gemini\antigravity-ide\brain\1c9a5b5d-ab00-4c42-9016-14b1768c1df1\dashboard_mockup_1780850450732.png)

### 2. Generate Post

![Generate — AI content generation with format/tone controls and variation cards](C:\Users\anups\.gemini\antigravity-ide\brain\1c9a5b5d-ab00-4c42-9016-14b1768c1df1\generate_mockup_1780850462428.png)

### 3. Post Editor

![Editor — Split-panel rich text editor with AI toolbar and context panel](C:\Users\anups\.gemini\antigravity-ide\brain\1c9a5b5d-ab00-4c42-9016-14b1768c1df1\editor_mockup_1780850475313.png)

### 4. Content Calendar

![Calendar — Weekly/monthly view with drag-and-drop scheduling and status filters](C:\Users\anups\.gemini\antigravity-ide\brain\1c9a5b5d-ab00-4c42-9016-14b1768c1df1\calendar_mockup_1780850508920.png)

### 5. Knowledge Base

![Knowledge Base — Brand profile management and source document library](C:\Users\anups\.gemini\antigravity-ide\brain\1c9a5b5d-ab00-4c42-9016-14b1768c1df1\knowledge_base_mockup_1780850521027.png)

### 6. Visual Studio

![Visual Studio — Template-based visual content editor with live preview](C:\Users\anups\.gemini\antigravity-ide\brain\1c9a5b5d-ab00-4c42-9016-14b1768c1df1\visual_studio_mockup_1780850557776.png)

### 7. Settings

![Settings — LinkedIn connection, AI provider config, and usage tracking](C:\Users\anups\.gemini\antigravity-ide\brain\1c9a5b5d-ab00-4c42-9016-14b1768c1df1\settings_mockup_1780850533179.png)

---

## Design Suggestions & Improvements Over Existing Mockups

After reviewing [09-ux-design-and-mockups.md](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/docs/design/09-ux-design-and-mockups.md), here are my recommendations:

### ✅ What's Great in the Existing Design Doc
- The **calm, work-focused** product feel is the right call — no marketing landing page
- **Sidebar navigation** with 8 sections is well-organized
- **Status badges** (draft/scheduled/published/failed) are essential
- The **"never publish without user action"** UX rule is critical
- **AI controls close to text** principle is sound

### 🔄 Suggested Improvements

| Area | Current Doc | Recommended Improvement |
|------|-------------|------------------------|
| **Theme** | "Neutral background" | **Dark theme default** with optional light mode. Dark themes are standard in creator/studio tools and reduce eye strain for content work |
| **Dashboard** | Basic text list of upcoming posts | **Stat cards** (drafts ready, scheduled, published) + **timeline view** for upcoming posts. Adds at-a-glance value |
| **Generate** | Simple input + variation boxes | Add **quality/relevance scores** on variations, **Knowledge Base toggle** as a visible switch, and **"Generate More"** button for iterating |
| **Editor** | Single-panel with right panel listed | **True split-panel layout**: 65/35 editor/context. The right panel should show knowledge citations, version history, and AI suggestions simultaneously |
| **Calendar** | Basic month grid | **Three views** (month/week/list) with **status-colored cards** and **drag handles**. Week view should be the default for a content creator's weekly planning |
| **Visual Studio** | Template selection + preview | Add **live preview with real-time control updates**, brand color picker, and **"Apply to Post"** button that links directly to the editor |
| **Settings** | Not detailed in existing doc | Add **tabbed settings** (LinkedIn, AI Provider, Brand Kit, Publishing) with **usage/cost dashboard** — this is important given the cost-control goals |
| **Navigation** | Text-only sidebar | **Icon + label sidebar** with collapsible mode, active state highlighting, and subtle transition animations |
| **Onboarding** | Not mentioned | Add a **first-run experience** — guided setup for brand profile, AI provider key, and optional LinkedIn connection |
| **Loading States** | Not mentioned | Add **skeleton screens** for all data-loading states, and **streaming animations** for AI generation (typewriter effect) |
| **Empty States** | Not mentioned | Design **meaningful empty states** for each section (e.g., "No drafts yet — Generate your first post!") |

> [!IMPORTANT]
> **Key Design Decision**: The existing doc mentions "Analytics" as a navigation item but places it after "Visual Studio." I recommend reordering to: Dashboard → Generate → Editor → Calendar → Knowledge Base → Visual Studio → Analytics → Settings — keeping the creative flow (generate → edit → schedule) front-and-center.

---

## Technology Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| Framework | Next.js | 15.x (App Router) | SSR, routing, file-based pages |
| Language | TypeScript | 5.x | Type safety |
| UI Components | shadcn/ui | Latest | Accessible, customizable component library |
| Styling | Tailwind CSS | 4.x | Utility-first styling |
| HTTP Client | Axios | 1.x | API communication with interceptors |
| Forms | React Hook Form | 7.x | Performant form handling |
| Validation | Zod | 3.x | Schema validation (shared with forms) |
| Rich Text Editor | TipTap | 2.x | Extensible editor with AI action support |
| Calendar | FullCalendar | 6.x | Month/week/list views, drag-and-drop |
| Icons | Lucide React | Latest | Consistent icon system (shadcn default) |
| State Management | Zustand | 5.x | Lightweight global state (auth, preferences) |
| Toast Notifications | Sonner | Latest | shadcn-integrated toast system |
| Date Utilities | date-fns | 4.x | Lightweight date formatting |
| Canvas/Visuals | html-to-image | Latest | PNG export for Visual Studio |

---

## Design System Specification

### Color Palette (Dark Theme)

```
Background:       hsl(222, 47%, 5%)    → #0a0e1a (deep navy)
Surface:          hsl(222, 30%, 10%)   → #141825 (card bg)
Surface Elevated: hsl(222, 25%, 14%)   → #1e2235 (hover/active)
Border:           hsl(222, 20%, 20%)   → rgba(255,255,255,0.08)

Primary:          hsl(239, 84%, 67%)   → #6366f1 (indigo-violet)
Primary Hover:    hsl(239, 84%, 60%)   → #5558e6

Accent Teal:      hsl(172, 66%, 50%)   → #2dd4bf
Accent Orange:    hsl(25, 95%, 53%)    → #f97316
Accent Green:     hsl(142, 71%, 45%)   → #22c55e
Accent Red:       hsl(0, 84%, 60%)     → #ef4444

Text Primary:     hsl(0, 0%, 95%)      → #f1f1f1
Text Secondary:   hsl(0, 0%, 64%)      → #a3a3a3
Text Muted:       hsl(0, 0%, 45%)      → #737373
```

### Typography
- **Font Family**: Inter (via Google Fonts) — clean, modern, excellent readability
- **Headings**: Semi-bold (600), sizes: h1=30px, h2=24px, h3=20px, h4=16px
- **Body**: Regular (400), 14px line-height 1.6
- **Small/Labels**: Medium (500), 12px, uppercase tracking for labels

### Spacing & Layout
- Sidebar width: **240px** (collapsible to 64px icon-only)
- Content max-width: **1280px** centered
- Card padding: **24px**
- Section gaps: **24px**
- Border radius: **12px** (cards), **8px** (buttons/inputs), **6px** (badges)

### Component Customization (shadcn/ui)
We'll use the following shadcn/ui components (installed via CLI):
- `Button`, `Card`, `Input`, `Textarea`, `Select`, `Badge`, `Tabs`, `Dialog`, `DropdownMenu`, `Sheet`, `Tooltip`, `Separator`, `Avatar`, `Calendar`, `Popover`, `Command`, `Toggle`, `Skeleton`, `Table`, `Switch`, `Slider`, `Progress`, `Label`, `RadioGroup`, `Checkbox`

---

## Frontend Architecture

### Directory Structure

```
frontend/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout with sidebar
│   ├── page.tsx                  # Redirect to /dashboard
│   ├── globals.css               # Tailwind + design tokens
│   ├── dashboard/
│   │   └── page.tsx
│   ├── generate/
│   │   └── page.tsx
│   ├── editor/
│   │   ├── page.tsx              # New post editor
│   │   └── [id]/
│   │       └── page.tsx          # Edit existing post
│   ├── calendar/
│   │   └── page.tsx
│   ├── knowledge-base/
│   │   └── page.tsx
│   ├── visual-studio/
│   │   └── page.tsx
│   ├── analytics/
│   │   └── page.tsx
│   └── settings/
│       └── page.tsx
├── components/
│   ├── ui/                       # shadcn/ui components (auto-generated)
│   ├── layout/
│   │   ├── app-sidebar.tsx       # Main sidebar navigation
│   │   ├── app-header.tsx        # Top header bar
│   │   ├── sidebar-nav-item.tsx  # Individual nav item
│   │   └── page-container.tsx    # Content wrapper
│   ├── dashboard/
│   │   ├── stat-card.tsx         # Overview stat cards
│   │   ├── recent-drafts.tsx     # Recent drafts list
│   │   ├── upcoming-posts.tsx    # Upcoming scheduled posts
│   │   └── quick-actions.tsx     # Quick generate/publish buttons
│   ├── generate/
│   │   ├── generate-form.tsx     # Input + controls form
│   │   ├── variation-card.tsx    # Single variation display
│   │   └── variation-grid.tsx    # Grid of variations
│   ├── editor/
│   │   ├── post-editor.tsx       # Main editor component
│   │   ├── editor-toolbar.tsx    # Formatting + AI actions toolbar
│   │   ├── ai-actions-bar.tsx    # Rewrite/shorten/expand buttons
│   │   ├── context-panel.tsx     # Right panel (knowledge, history, suggestions)
│   │   ├── version-history.tsx   # Version list
│   │   └── schedule-dialog.tsx   # Schedule post modal
│   ├── calendar/
│   │   ├── content-calendar.tsx  # FullCalendar wrapper
│   │   ├── calendar-event.tsx    # Custom event card
│   │   └── calendar-filters.tsx  # Status filter chips
│   ├── knowledge/
│   │   ├── brand-profile-card.tsx
│   │   ├── source-table.tsx      # Knowledge sources table
│   │   ├── add-source-dialog.tsx # Upload/paste modal
│   │   └── source-status-badge.tsx
│   ├── visual/
│   │   ├── template-selector.tsx
│   │   ├── visual-preview.tsx    # Live preview canvas
│   │   └── visual-controls.tsx   # Brand color, font, layout controls
│   ├── analytics/
│   │   ├── metrics-form.tsx      # Manual metrics entry
│   │   └── performance-chart.tsx
│   ├── settings/
│   │   ├── linkedin-settings.tsx
│   │   ├── ai-provider-settings.tsx
│   │   ├── brand-kit-settings.tsx
│   │   └── usage-dashboard.tsx
│   └── shared/
│       ├── status-badge.tsx      # Reusable post status badge
│       ├── format-badge.tsx      # Post format badge
│       ├── empty-state.tsx       # Reusable empty state component
│       ├── loading-skeleton.tsx  # Page-level skeleton loader
│       └── ai-streaming-text.tsx # Typewriter animation for AI output
├── lib/
│   ├── api/
│   │   ├── client.ts             # Axios instance with interceptors
│   │   ├── posts.ts              # Post API calls
│   │   ├── ai.ts                 # AI generation API calls
│   │   ├── knowledge.ts          # Knowledge base API calls
│   │   ├── linkedin.ts           # LinkedIn API calls
│   │   ├── calendar.ts           # Calendar API calls
│   │   ├── visual-assets.ts      # Visual assets API calls
│   │   ├── analytics.ts          # Analytics API calls
│   │   ├── brand-profile.ts      # Brand profile API calls
│   │   └── auth.ts               # Auth API calls
│   ├── validators/
│   │   ├── post.schema.ts        # Zod schemas for posts
│   │   ├── generate.schema.ts    # Zod schemas for generation
│   │   └── knowledge.schema.ts   # Zod schemas for knowledge
│   ├── constants.ts              # Enums, format/tone labels, etc.
│   ├── utils.ts                  # Helper functions
│   └── types.ts                  # Shared TypeScript interfaces
├── hooks/
│   ├── use-posts.ts              # Post data fetching
│   ├── use-generate.ts           # AI generation state
│   ├── use-knowledge.ts          # Knowledge base state
│   ├── use-calendar.ts           # Calendar events
│   └── use-debounce.ts           # Input debouncing
├── stores/
│   ├── auth-store.ts             # Auth state (Zustand)
│   └── preferences-store.ts     # UI preferences (theme, sidebar collapse)
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── components.json               # shadcn/ui config
```

### Axios API Layer Design

```typescript
// lib/api/client.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL, // http://localhost:5000/api
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — unified error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle auth expiry
    }
    return Promise.reject(error.response?.data?.error || error);
  }
);
```

---

## Proposed Changes

### Phase 1: Foundation (Scaffold + Design System)

#### [NEW] Next.js App Scaffold
- Initialize Next.js 15 with App Router, TypeScript, Tailwind CSS, ESLint
- Install and configure shadcn/ui (dark theme default)
- Install Axios, Zustand, Lucide React, date-fns, Sonner
- Set up the Axios API client with interceptors
- Configure `globals.css` with the design token system above

#### [NEW] [app/layout.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/layout.tsx)
- Root layout with sidebar + main content area
- Inter font from Google Fonts
- Theme provider (dark mode default)
- Toast provider (Sonner)

#### [NEW] Layout Components
- `app-sidebar.tsx` — Collapsible sidebar with icon + label navigation, active state
- `app-header.tsx` — Top bar with page title, breadcrumbs, action buttons
- `page-container.tsx` — Consistent content padding and max-width

---

### Phase 2: Dashboard Page

#### [NEW] [app/dashboard/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/dashboard/page.tsx)
- Stat cards row: Drafts Ready, Scheduled This Week, Published This Month
- Recent Drafts section with post cards (title, status badge, format, quick actions)
- Upcoming Posts timeline
- Quick action buttons: "Generate Post", "Quick Publish"
- Skeleton loading states
- Empty states for new users

---

### Phase 3: Generate Page

#### [NEW] [app/generate/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/generate/page.tsx)
- Large input textarea for ideas/topics/notes
- Format selector (dropdown with all 6 PostFormat values)
- Tone selector (dropdown with all 6 Tone values)
- Variation count control (1-5)
- Knowledge Base toggle
- Generate button with loading/streaming state
- Variation cards grid with "Edit" and "Save as Draft" actions
- AI streaming animation during generation

---

### Phase 4: Post Editor

#### [NEW] [app/editor/[id]/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/editor/%5Bid%5D/page.tsx)
- Install and configure TipTap rich text editor
- Split-panel layout (65/35)
- **Left panel**: Title, format/tone badges, editor toolbar (B/I/List + AI actions), TipTap editor area, character count, Schedule/Copy buttons
- **Right panel**: Knowledge citations, version history list, AI suggestions, visual asset preview
- AI action toolbar: Rewrite, Shorten, Expand, Improve, Change Tone
- Schedule dialog (date/time picker)
- Auto-save with debounce

---

### Phase 5: Content Calendar

#### [NEW] [app/calendar/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/calendar/page.tsx)
- Install and configure FullCalendar (React)
- Month/Week/List view toggles
- Status filter chips (Draft, Scheduled, Published, Failed)
- Custom event rendering with status-colored cards
- Drag-and-drop rescheduling (updates `scheduledFor` via API)
- Click event → navigate to editor

---

### Phase 6: Knowledge Base

#### [NEW] [app/knowledge-base/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/knowledge-base/page.tsx)
- Brand Profile card (headline, audience, pillars, voice rules) with edit mode
- Knowledge Sources table (name, type badge, status badge, actions)
- Add Source dialog (paste text, upload file, or enter URL)
- Process action trigger
- Delete confirmation dialog

---

### Phase 7: Visual Studio + Analytics + Settings

#### [NEW] [app/visual-studio/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/visual-studio/page.tsx)
- Template selector (Quote Card, Banner, Announcement)
- Live preview canvas
- Controls panel: brand color picker, logo upload, font selector, layout toggle
- Export PNG button (using html-to-image)

#### [NEW] [app/analytics/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/analytics/page.tsx)
- Manual metrics entry form per post
- Simple performance summary cards
- Post notes

#### [NEW] [app/settings/page.tsx](file:///f:/AI-powered%20LinkedIn%20Content%20Assistant/frontend/app/settings/page.tsx)
- Tabbed layout: LinkedIn, AI Provider, Brand Kit, Publishing
- LinkedIn OAuth connection flow
- AI provider selection + API key management
- Usage & cost dashboard with progress bars

---

## User Review Required

> [!IMPORTANT]
> **Tailwind CSS Version**: The project docs mention Tailwind CSS. shadcn/ui's latest version works with **Tailwind CSS v4** (the newest). Should I use **Tailwind v4** (latest, new CSS-first config) or **Tailwind v3** (stable, traditional `tailwind.config.js`)? I recommend **v4** since we're starting fresh.

> [!IMPORTANT]
> **State Management**: For the MVP (single-user, no complex state), I plan to use **Zustand** only for auth token and UI preferences, and keep page-level state in React's `useState`/`useReducer`. If you prefer a heavier solution like React Query/TanStack Query for server state caching, let me know.

> [!WARNING]
> **Frontend Scaffolding**: The current `frontend/` directory has a manual folder structure with `.gitkeep` files but **no `package.json` or Next.js app**. I will need to scaffold a fresh Next.js app inside this directory, which will replace the current placeholder structure. The current `.gitkeep`-only subdirectories (app/, components/, hooks/, lib/) will be replaced with real code. Is this acceptable?

## Open Questions

1. **App Name**: The docs alternate between "LinkedIn AI Content Platform" and "LinkedIn AI Studio." Which name should be used in the UI?

2. **Light Mode**: Should I build both dark and light themes from the start, or focus on dark-only for MVP and add light mode later?

3. **Analytics Page Priority**: The existing mockup doc doesn't include an Analytics mockup. Since this is Phase 7 (later milestone), should I defer the analytics page implementation and focus on the core creative flow first (Dashboard → Generate → Editor → Calendar → Knowledge Base)?

4. **Authentication Flow**: The MVP assumes a single owner. Should I implement a simple login page, or skip auth UI entirely and assume the user is always authenticated for MVP?

5. **Mobile Responsiveness**: Should the MVP be fully responsive (mobile-friendly), or is desktop-first acceptable since this is a personal productivity tool?

---

## Verification Plan

### Build Verification
- `npm run dev` starts without errors
- All pages render with correct layouts
- Sidebar navigation works across all routes
- shadcn/ui components render with correct dark theme styling

### Visual Verification
- Compare each implemented page against the mockups above
- Verify consistent spacing, typography, and color usage
- Check loading states and empty states
- Test sidebar collapse/expand animation

### Integration Verification
- Axios client connects to `http://localhost:5000/api`
- API calls handle loading, success, and error states correctly
- Forms validate with Zod schemas before submission
- Calendar events sync with post data from API
