# BOL — Voice × Map

> **Speak. Pin. Report.**
>
> A voice-first, location-aware platform for reporting and tracking everyday public infrastructure problems.

BOL is a reporting and tracking prototype built around a simple idea: documenting everyday problems in our surroundings should be easier, more intuitive and more accessible.

Designed with voice-first interaction and location-aware reporting at its core, BOL brings issue reporting, community engagement, tracking and analytical tools into one interface. It explores how speaking instead of typing can reduce friction, particularly for people more comfortable communicating in their native language.

---

## The Problem

Potholes, overflowing waste, damaged streetlights, drainage problems and other public infrastructure issues are easy to notice but often unnecessarily difficult to report.

Existing reporting experiences can be fragmented, text-heavy or intimidating to navigate. Language barriers, complicated forms and a lack of visible tracking can discourage people from participating in improving their surroundings.

BOL explores a more approachable way to document, locate and follow these problems.

## The Idea

**Speak. Pin. Report.**

BOL combines voice input, issue categorization, location mapping, community interaction and reporting tools into a unified interface.

Rather than treating reporting as a lengthy administrative process, BOL focuses on making the experience straightforward:

- Describe the problem.
- Identify where it happened.
- Submit a structured report.
- Explore reported issues.
- Follow their status.

### Voice as an Accessibility Layer

BOL explores voice-first reporting to reduce dependence on typing and text-heavy interaction.

The idea is particularly relevant in a multilingual country like India, where people may feel more comfortable describing a problem in their native language than navigating an interface primarily designed around written text.

Voice input and language support depend on browser and implementation capabilities.

---

## Features

### Phase 1 — Reporting & Community Engagement

- **Multi-step reporting workflow** — Structured issue reporting through Category → Details → Location → Review.
- **Photo uploads** — Attach images to reports, with prototype analysis for problem type, severity and confidence.
- **Voice input** — Describe problems through browser speech recognition where supported.
- **Simulated AI analysis** — Generate suggested categories, severity, urgency, responsible departments and complaint text.
- **GPS location** — Detect the user's location through browser geolocation.
- **Interactive location selection** — Select and adjust locations using an interactive Leaflet map.
- **Address lookup** — Reverse geocoding through Nominatim.
- **Issue feed** — Explore reports with sorting for newest, most upvoted and trending.
- **Natural-language feed search** — Search and explore reports through the prototype's search functionality.
- **Issue status tracking** — Follow issue states through Reported → In Review → In Progress → Resolved / Rejected.
- **Community interaction** — Upvote reports and participate through comments.

### Phase 2 — Administration & Insights

- **Admin dashboard** — Search, filter and manage reports through an administrative interface.
- **Status management** — Update issue statuses and add administrative notes.
- **Area Health Score** — Prototype area-health visualization with a score, narrative and classification.
- **Priority actions** — Ranked suggestions for potential actions.
- **Problem hotspots** — Visualize areas with concentrated issue reporting.
- **Sentiment Pulse** — Explore sentiment summaries and complaint-related insights.
- **Resolution suggestions** — Simulated suggestions for root causes, action plans, departments, budget ranges and responses.
- **Complaint letter generation** — Generate structured complaint letters in an Indian administrative format.
- **Hindi translation** — Translation functionality within the complaint-letter workflow.
- **PDF export** — Download generated complaint letters as PDFs.
- **WhatsApp sharing** — Share generated complaint content through supported sharing links.
- **AI Area Predictor** — Prototype locality-based insights, issue summaries and monsoon-risk suggestions.
- **Notifications** — In-app status-related alerts with read-state functionality.
- **User profiles** — Track reports, resolved issues and earned badges.

### Phase 3 — Experience & Usability

- **Duplicate report warnings** — Detect potential duplicate reports within the prototype's defined reporting window.
- **Duplicate detection** — Compare report text and titles for potential similarity.
- **User impact profile** — Progression and activity badges.
- **Status timelines** — Visual reporting history, timestamps, notes and status indicators.
- **Copy report links** — Share individual issue pages.
- **Print support** — Print issue details.
- **Role-oriented interfaces** — Citizen and administrator login and registration experience.
- **Empty-state guidance** — Clear interface messaging when no reports are available.

---

## Technology Stack

| Technology | Role |
|---|---|
| React 18 | Frontend interface |
| Vite | Development and build tooling |
| Tailwind CSS | Styling |
| React Router v6 | Application navigation |
| Leaflet | Interactive mapping |
| React Leaflet | React integration for maps |
| Nominatim | Geocoding and reverse geocoding |
| Lucide React | Icons |
| React Context | Application-wide state |
| localStorage | Browser-side persistence |
| Web Speech API | Voice input where supported |
| Rule-based simulator | Simulated AI analysis and suggestions |
| Syne | Display typography |
| DM Sans | Body typography |

---

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/ZenxPrince/BOL
cd BOL
npm install
npm run dev
```

The development server typically runs at:

```text
http://localhost:5173
```

### Production Build

```bash
npm run build
```

---

## Project Structure

```text
src/
├── components/
│   ├── Navbar
│   ├── IssueCard
│   ├── AIBadge
│   ├── AIChatbot
│   ├── Toast
│   └── ...
├── context/
│   └── AppContext
├── lib/
│   └── AI simulator
├── pages/
│   ├── Landing
│   ├── Login
│   ├── Register
│   ├── Feed
│   ├── ReportIssue
│   ├── IssueDetail
│   ├── AdminDashboard
│   ├── Profile
│   ├── Notifications
│   └── LetterGenerator
└── utils/
    └── helpers
```

---

## Prototype Limitations

BOL is a hackathon prototype designed to demonstrate a voice-first reporting experience.

- AI-related functionality is simulated through rule-based logic rather than a live AI model in the documented implementation.
- Browser-side persistence is used where implemented through localStorage.
- Map and geocoding functionality may rely on external services.
- Voice recognition availability and supported languages depend on the browser and device.
- BOL does not currently represent a verified integration with government authorities or official grievance-management systems.

The prototype demonstrates an interface and workflow, not an operational government infrastructure platform.

---

## Builder

**Prince Vyas**

Independently built, integrated and designed for the hackathon.

---

## Why BOL?

Problems in our surroundings are easy to see. Reporting them should be approachable.

BOL explores how voice, maps and accessible interfaces can help people turn everyday observations into structured reports — without making the process unnecessarily complicated.

> **Speak. Pin. Report.**
