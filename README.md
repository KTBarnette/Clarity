# ClarityOps

ClarityOps is a polished internal request intake and approval MVP built with Next.js App Router. It turns messy business requests into a simple approval workflow with deterministic AI-style triage, role-based views, and browser-local demo persistence.

## Project Overview

The app is designed as a lightweight internal workflow demo:

- Requesters submit internal business requests with title, department, description, impact, and deadline.
- Managers review a triaged queue with summary, priority, suggested owner, risk, and recommended action.
- Status changes update the request timeline and requester guidance.
- Demo state persists in `localStorage` so the experience survives page refreshes on a single machine.

## Features

- Dual-role experience for requesters and managers
- Deterministic AI-style triage with no external API dependency
- Manager queue filters by status and priority
- Per-request activity timeline
- Local demo reset and browser persistence
- Static production build compatible with Next.js App Router

## User Roles

- `Requester`: submits requests and views only a simplified status-focused experience.
- `Manager`: reviews the full queue, filters requests, and approves, rejects, or requests more information.

## Local Setup

### Requirements

- Node.js 18.17+ (required by modern Next.js)
- npm

### Install and Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build Instructions

Run the production verification commands:

```bash
npm run lint
npm run build
```

To serve the production build locally after building:

```bash
npm run start
```

## AI Tools Used

- A local deterministic triage helper that produces summary, priority, owner, risk, and recommended-action copy.
- No hosted model, API key, or third-party AI service is required.
- The current implementation is intentionally stubbed for demo and UX validation purposes.

## Suggested Production Improvements

1. Add real authentication and role-based access control instead of demo role switching.
2. Move request data, notes, and audit history from `localStorage` into a backend database and API layer.
3. Add observability and operational workflows such as notifications, SLA tracking, and audit logging.
