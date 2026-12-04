# Chief — AI Chief of Staff

An AI Chief of Staff workspace designed to turn incoming messages, tasks, and updates into triaged action items with user-defined AI Memory, permission guardrails, reversible actions, activity logs, and fast fallback reliability for live demos.

## Live Links & Repository

* **Frontend (Vercel):** https://personal-staff-web.vercel.app
* **Backend (Render):** https://personal-staff-web.onrender.com
* **Source Code (GitHub):** https://github.com/avneeshkryadav0-gif/personal-staff-web

## Core Features

* **Action Inbox & Triage:** Converts raw inputs and preset/simulated messages into structured action items with risk levels, summaries, and recommended actions.
* **AI Memory & Preferences:** Stores user preferences and scheduling/communication rules to guide task triage.
* **Trust & Permission Guardrails:** Enforces permission rules with explicit `CONFIRM` overrides for higher-risk or sensitive actions.
* **5-Second Undo & Demo Reset:** Supports reversible actions with a 5-second undo window and a `/api/demo/reset` endpoint to reset demo state cleanly.
* **Activity & Analytics Views:** Tracks action history, audit logs, and live metrics across the workspace.
* **Low-Latency Fallbacks:** Uses strict timeout caps and local fallback extraction so UI interactions remain fast even if external APIs or databases are slow or unavailable.

## Tech Stack

* **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
* **Backend:** Node.js, Express, TypeScript, Groq API (`openai/gpt-oss-120b`), Supabase PostgreSQL
* **Deployment:** Vercel (frontend) and Render (backend)

## Project Structure

```text
personal-staff-web/
├── backend/
│   ├── src/
│   │   ├── index.ts
│   │   └── services/
│   │       ├── aiService.ts
│   │       ├── supabase.ts
│   │       └── supabaseClient.ts
│   ├── package.json
│   └── tsconfig.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── pages/
│   │   └── types/
│   ├── package.json
│   └── vite.config.ts
└── README.md
