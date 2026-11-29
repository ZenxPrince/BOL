# BOL — Voice-First Civic Reporting | Every Voice Leaves a Mark

<p align="center">
  <strong>Speak. Pin. Report.</strong>
</p>

<p align="center">
  A voice-first, location-aware civic reporting prototype engineered to turn everyday observations into structured, actionable civic records.
</p>

<p align="center">
  <a href="https://zenxprince.github.io/BOL/"><strong>Live Application</strong></a>
  ·
  <a href="https://github.com/ZenxPrince/BOL"><strong>Source Repository</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Crafted%20Independently%20By-Prince%20Vyas-111111?style=flat-square" alt="Crafted Independently By Prince Vyas" />
  <img src="https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Build-Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Maps-Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/Deployment-GitHub%20Pages-222222?style=flat-square&logo=github" alt="GitHub Pages" />
</p>

---

## Overview

**BOL** is a solo-engineered civic-tech prototype independently architected, designed, and built from the ground up by **Prince Vyas** to reimagine how citizens document everyday urban infrastructure problems.

From damaged roads and overflowing waste to malfunctioning streetlights and drainage failures, civic issues are effortless to point out in person—yet needlessly frustrating to report through rigid, form-heavy portals.

BOL bridges that gap by fusing **voice-first reporting, client-side NLP simulation, interactive geospatial mapping, community discovery, and administrative triage** into one cohesive web experience.

> **Core philosophy:** Reporting a civic issue should feel as natural as speaking what you see—not wrestling with a government spreadsheet.

---

## The Problem

Civic infrastructure issues often go unreported for weeks because traditional reporting interfaces introduce friction at every step:

- Multi-step forms demand manual categorization and formal written essays.
- Typing detailed reports on mobile screens while standing on a street is impractical.
- Text-only complaints without accurate map coordinates are slow to locate and verify.
- Disconnected workflows separate spotting a problem from tracking or sharing it.

---

## The BOL Workflow

### Speak → Structure → Locate → Review → Share

| Stage | Interaction |
| :--- | :--- |
| **01 — Describe** | Capture the civic issue naturally using browser voice input or text. |
| **02 — Structure** | Transform raw speech into a categorized, structured issue report. |
| **03 — Locate** | Pinpoint the exact spot on an interactive map with geolocation and address lookup. |
| **04 — Review** | Inspect, edit, and fine-tune every field before publishing. |
| **05 — Share** | Export, copy, or distribute formatted report details beyond the app. |

---

## Core Capabilities

### Voice-First Civic Reporting
- **Browser speech capture:** Integrates the Web Speech API where supported by browser capabilities and permissions.
- **Natural-language structuring:** Converts spoken descriptions into clean, editable issue fields.
- **Frictionless fallback:** Instant switching between voice capture and manual text entry.

### Location-Aware Documentation
- **Interactive mapping:** Built with Leaflet and React Leaflet for fluid spatial interaction.
- **Live geolocation:** Automatically detects user coordinates when permitted.
- **Geocoding workflows:** Address lookup and map-based pinning for precise context.

### Community Discovery & Citizen Workspace
- **Public issue feed:** Instant client-side search, category and status filters, and sorting by recency or community traction.
- **Civic engagement:** Upvote pressing issues, contribute comments, and follow status timelines.
- **Personal dashboard:** Prototype authentication, personal issue history, profile view, and notifications.

### Administrative Triage Dashboard
- **Management queue:** Filterable issue pipeline with status controls and resolution workflows.
- **Operational insights:** Summary metrics and simulated triage panels.

### Client-Side Rule-Based AI Simulation
Engineered with a custom, deterministic client-side simulator that brings intelligent assistance to the workflow with zero external API overhead:

- **Voice transcript refinement** and automated issue categorization
- **Natural-language search interpretation** across the issue feed
- **Duplicate-report detection** simulation
- **Resolution suggestions** and human-readable status narration
- **Formal complaint letter generation** ready for external sharing
- **Hindi translation workflow** for broader linguistic accessibility
- **Civic assistance chatbot** and dashboard analytics panels

> **Implementation transparency:** The built-in simulator runs entirely on client-side rule-based logic rather than a connected production LLM. Its outputs showcase the end-to-end UX and should be treated as demonstration output rather than authoritative analysis.

---

## Architecture & Technology

BOL is engineered as a modular, client-side React 18 application powered by React Context for shared state and `localStorage` for browser persistence.

```mermaid
flowchart TD
    A["Citizen / Admin User"] --> B["BOL Frontend (React 18 + Vite)"]
    B --> C["Voice-First Reporting"]
    B --> D["Public Feed & Issue Details"]
    B --> E["Profile & Notifications"]
    B --> F["Admin Dashboard"]
    C --> G["Web Speech API"]
    C --> H["Leaflet Map Integration"]
    B --> I["Client-Side Rule-Based Simulator"]
    B --> J["React Context State"]
    J --> K["Browser localStorage"]

    L["Separate Backend Scaffold"] -.-> M["Not Connected to Deployed Frontend"]
```

> **Backend architecture note:** The live GitHub Pages deployment operates as a standalone client-side application. A separate backend scaffold is included in `server/` for future full-stack integration and is not connected to the deployed frontend.

### Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite | Modular component architecture and rapid build pipeline |
| **Styling & Icons** | Tailwind CSS, Lucide React | Crisp utility-first UI and consistent iconography |
| **Routing & State** | React Router v6, React Context | Client-side navigation and centralized state management |
| **Persistence** | Browser `localStorage` | Zero-latency client-side data persistence |
| **Maps & Geo** | Leaflet, React Leaflet | Interactive mapping and spatial coordinate selection |
| **Voice & Logic** | Web Speech API, Rule-Based Engine | Native browser speech input and client-side AI workflows |
| **Deployment** | GitHub Pages, Docker, Nginx | Static cloud hosting and containerized production setup |

---

## Engineering Decisions

| Decision | Rationale |
| :--- | :--- |
| **Browser-first voice interaction** | Eliminates friction in documenting street-level issues without requiring third-party apps. |
| **Editable structured reports** | Keeps humans in the loop so every detail can be verified before sharing. |
| **Map-based location selection** | Pairs every description with unambiguous geographic context. |
| **Client-side AI simulation** | Delivers rich, responsive intelligent workflows with zero external API keys or latency. |
| **Local browser persistence** | Ensures instant usability and zero-cost hosting without a live database dependency. |
| **Hash-based routing** | Supports client-side deep-linking and navigation on static GitHub Pages hosting. |

---

## Project Organization

```text
BOL/
├── public/                     # Static assets and deployment metadata
├── server/                     # Standalone backend scaffold (decoupled from deployed frontend)
├── src/
│   ├── components/             # Modular UI components (Navbar, IssueCard, MapPicker, VoiceRecorder)
│   ├── context/                # Centralized application state via React Context (AppContext)
│   ├── lib/                    # Client-side AI rule engine, geocoding helpers, and data schemas
│   ├── pages/
│   │   ├── Landing.jsx         # Product showcase and workflow entry point
│   │   ├── ReportIssue.jsx     # Voice-first reporting and interactive map-pinning studio
│   │   ├── Feed.jsx            # Community issue discovery, search, and multi-criteria filtering
│   │   ├── IssueDetail.jsx     # Full report view, status progression, and community discussion
│   │   ├── AdminDashboard.jsx  # Administrative triage queue and civic summary metrics
│   │   ├── Profile.jsx         # Citizen contribution history and notifications
│   │   ├── Login.jsx           # Prototype user sign-in view
│   │   └── Register.jsx        # Prototype user onboarding view
│   └── utils/                  # Formatting, report export, and localStorage persistence utilities
├── Dockerfile                  # Production container specification
├── docker-compose.yml          # Multi-service container orchestration
├── nginx.conf                  # Production static asset server configuration
├── vite.config.js              # Vite bundler and GitHub Pages deployment setup
└── package.json                # Project dependencies and build scripts
```

---

## Run Locally

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**

### Setup & Development

```bash
git clone https://github.com/ZenxPrince/BOL.git
cd BOL

npm install
npm run dev
```

The development server launches at `http://localhost:5173`.

### Production Build & Preview

```bash
npm run build
npm run preview
```

### Run with Docker

```bash
docker compose up --build
```

---

## Design Philosophy

- **Voice before unnecessary friction:** Speaking what you see beats typing into rigid forms.
- **Geographic context matters:** A civic report is only as actionable as its location precision.
- **Human-in-the-loop control:** Automated structuring assists the citizen without taking away final review.
- **Crafted for zero-barrier prototyping:** Built to run smoothly anywhere without paid API dependencies.

---

## Scope & Limitations

BOL is an independent civic-tech prototype, not an official government grievance portal:

- Reports persist locally in the browser (`localStorage`) and are not submitted to municipal authorities.
- Intelligent assistance features run on deterministic client-side rules rather than a hosted LLM.
- Voice capture and GPS accuracy depend on browser support, device hardware, and user permissions.

---

## Creator & Origin

**BOL** was conceptualized, architected, designed, and built **independently from scratch by Prince Vyas** for the **Scaler × Wispr Flow — India Runs on Voice** hackathon.

Every layer of the product—from the voice-first UX and interactive map workflows to the client-side AI rule engine, admin dashboard, and deployment pipeline—was crafted solo as an end-to-end engineering showcase.

- **Creator:** [Prince Vyas](https://github.com/ZenxPrince)
- **Live Application:** [zenxprince.github.io/BOL](https://zenxprince.github.io/BOL/)
- **Source Code:** [github.com/ZenxPrince/BOL](https://github.com/ZenxPrince/BOL)

---

## License

Distributed under the [MIT License](LICENSE).

---

<p align="center">
  <strong>BOL — Every voice leaves a mark.</strong><br />
  <sub>Engineered independently by Prince Vyas.</sub>
</p>
