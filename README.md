# BOL — Voice-First Civic Reporting | Every Voice Leaves a Mark

<p align="center">
  <strong>Speak. Pin. Report.</strong>
</p>

<p align="center">
  A voice-first, location-aware civic reporting prototype built to simplify how people document everyday urban infrastructure problems.
</p>

<p align="center">
  <a href="https://zenxprince.github.io/BOL/">Live Application</a> ·
  <a href="https://github.com/ZenxPrince/BOL">Source Repository</a>
</p>

---

## Overview

**BOL** is an independently developed civic-tech prototype exploring a more natural way to document and communicate civic infrastructure problems through voice, structured information and geographic context.

Whether someone encounters a pothole, overflowing waste, a damaged streetlight or another local infrastructure issue, the reporting process shouldn't begin with navigating complicated forms.

BOL explores a voice-first interaction model in which a person describes a problem, reviews structured information, associates the issue with a location and works with a shareable report.

The project brings together **voice interaction, natural-language processing simulation, interactive mapping, geolocation, civic issue workflows and a community-oriented interface** within a single web application.

> **The central idea:** Make civic issue documentation more natural, contextual and accessible.

## The problem

Civic infrastructure problems are frequently observed long before they are formally documented.

The friction is often in the documentation process itself:

- Traditional forms can require manual categorization and written descriptions.
- Describing an issue formally may be inconvenient for some users.
- Reports without geographic context can be difficult to interpret.
- A reporting interface can create unnecessary friction between identifying a problem and documenting it.

BOL explores an alternative interaction design built around natural speech and location-aware reporting.

## The BOL workflow

**Speak → Structure → Locate → Review → Share**

| Stage | Interaction |
|---|---|
| **01 — Describe** | Communicate the civic issue using voice or available interface input. |
| **02 — Structure** | Organize reporting information into a structured issue workflow. |
| **03 — Locate** | Associate the issue with a geographic location using the map and location tools. |
| **04 — Review** | Inspect and refine the report information. |
| **05 — Share** | Use the resulting report information outside the application where supported. |

---

## Core capabilities

### Voice-first civic reporting

BOL explores speech as a primary reporting interaction rather than treating voice as an incidental feature.

- Browser-based speech input where supported
- Natural-language issue descriptions
- Voice-assisted reporting workflow
- Structured report interaction

Voice input availability depends on browser capabilities and permissions.

### Location-aware issue documentation

Geographic context is an important part of understanding civic infrastructure issues.

BOL integrates a map-oriented reporting workflow with location functionality.

- Interactive maps powered by Leaflet
- React Leaflet integration
- Browser geolocation support
- Location selection and map-based interaction
- Geocoding and reverse-geocoding workflows through Nominatim where implemented

### Civic issue interface

The application includes a community-oriented issue interface designed around the reporting and tracking of civic problems.

- Issue feed
- Issue detail interface
- Structured issue categories
- Issue interaction components
- User-oriented reporting interface
- Profile and notification interfaces
- Administrative issue-management interface

### Offline rule-based AI simulation

BOL includes a built-in rule-based simulator for its AI-style processing workflows.

Rather than requiring an external AI API key, the prototype uses local rule-based logic for the relevant simulated features.

This allows the prototype to demonstrate AI-style structured interactions without depending on a paid hosted model.

<sub>The simulator is rule-based and is not a connected large language model.</sub>

---

## Architecture and technology

BOL is built using a React-based frontend architecture with modular application components, shared state management, browser-based persistence and mapping integration.

### Technology stack

| Technology | Purpose |
|---|---|
| **React 18** | Component-driven application interface |
| **Vite** | Development server and build tooling |
| **Tailwind CSS** | Utility-based interface styling |
| **React Router v6** | Client-side routing |
| **React Context** | Shared application state |
| **localStorage** | Browser-based persistence |
| **Leaflet** | Interactive mapping |
| **React Leaflet** | Map integration with React |
| **Nominatim** | Geocoding workflows |
| **Lucide React** | Interface iconography |
| **Web Speech API** | Browser-based speech input where supported |
| **Rule-based simulator** | Offline AI-style processing logic |
| **Docker** | Container configuration |
| **GitHub Pages** | Web deployment |

### Architectural approach

- **Component-based UI:** Interface elements are organized into reusable components and page-level views.
- **Shared application state:** React Context provides shared state across relevant parts of the application.
- **Browser persistence:** localStorage supports persistence of application data in the browser.
- **Client-side navigation:** React Router manages application navigation.
- **Map integration:** Leaflet and React Leaflet provide interactive geographic context.
- **Local simulation:** Rule-based processing avoids mandatory external AI credentials for the built-in simulator.

---

## Project organization

```text
BOL/
├── public/
├── server/
├── src/
│   ├── components/
│   │   ├── Navbar
│   │   ├── IssueCard
│   │   └── ...
│   ├── context/
│   │   └── AppContext
│   ├── lib/
│   │   └── ...
│   ├── pages/
│   │   ├── Landing
│   │   ├── Login
│   │   ├── Register
│   │   ├── Feed
│   │   ├── ReportIssue
│   │   ├── IssueDetail
│   │   ├── AdminDashboard
│   │   └── ...
│   └── utils/
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── vite.config.js
└── package.json
```

---

## Run locally

### Requirements

- Node.js
- npm

### Clone the repository

```bash
git clone https://github.com/ZenxPrince/BOL.git
cd BOL
```

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

The development server typically runs at:

`http://localhost:5173`

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

---

## Docker

Docker configuration is included in the repository.

```bash
docker compose up --build
```

The application is served through the configured container setup.

---

## Design philosophy

BOL is built around several design considerations:

- **Voice before unnecessary friction:** Natural speech can provide an alternative to manually completing every field.
- **Geographic context matters:** An issue is more useful when its location is understandable.
- **Structured information:** Natural descriptions can be organized into a more usable reporting format.
- **Accessible interaction:** Voice and location-aware interfaces can offer alternative interaction paths.
- **Practical prototyping:** Demonstrate the interaction model without requiring paid AI infrastructure.
- **Human review:** Reports should remain reviewable rather than treating automated output as unquestionable.

---

## Scope and limitations

BOL is a civic reporting prototype, not a live government complaint portal.

- It does not claim to submit complaints directly to municipal authorities.
- Its built-in AI-style processing uses rule-based simulation.
- Speech recognition depends on browser support.
- GPS functionality depends on device, browser and user permissions.
- Mapping and geocoding functionality may depend on external services.
- Browser-based persistence is not equivalent to a centralized production database.

---

## Development

BOL was independently designed and developed by **Prince Vyas** for the **Scaler × Wispr Flow — India Runs on Voice** hackathon.

The project explores the intersection of:

- Voice-first interaction design
- Civic technology
- Geographic information and mapping
- Natural-language interfaces
- Frontend systems engineering
- Accessible digital interaction

The application represents an independent engineering exploration of how voice and geographic context can be combined to simplify civic issue documentation.

---

## Frequently asked questions

### What is BOL?

BOL is a voice-first civic reporting prototype that combines natural-language reporting, location-aware interaction and structured civic issue documentation.

### What problem does BOL explore?

BOL explores how to reduce the friction involved in documenting everyday civic infrastructure problems through voice and geographic context.

### Does BOL use a paid AI API?

Its built-in AI-style simulator uses rule-based logic and does not require a paid AI API.

### Does BOL send reports to municipal authorities?

No. BOL is a prototype for documenting and working with civic issue reports, not an official municipal submission platform.

### What technologies does BOL use?

BOL uses React, Vite, Tailwind CSS, React Router, React Context, Leaflet, React Leaflet, Nominatim and browser-based technologies including localStorage and speech input where supported.

### Can BOL run locally?

Yes. The application can be run locally using npm and its included project configuration.

---

## Links

- **Application:** https://zenxprince.github.io/BOL/
- **Repository:** https://github.com/ZenxPrince/BOL

---

<p align="center">
  <strong>BOL — Every voice leaves a mark.</strong>
</p>

<p align="center">
  Independently built by Prince Vyas.
</p>
