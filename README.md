# SupAdmin

A database administration dashboard for Supabase with schema exploration, SQL editing, and AI-powered query assistance.

[![License: Elastic 2.0](https://img.shields.io/badge/License-Elastic%202.0-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)

## What it does

- Browse and edit table data with an interactive grid
- Explore database schema and relationships
- Write and execute SQL queries with syntax highlighting
- Get AI assistance for query building and database questions
- Create custom dashboard panels and visualizations
- Works with both anon key (RLS-protected) and service_role key (admin) modes

<img width="1937" height="1124" alt="screenshot_2" src="https://github.com/user-attachments/assets/f77683c1-5a73-4259-a550-2e72d9f1e3f5" />


<img width="1940" height="1124" alt="screenshot_1" src="https://github.com/user-attachments/assets/b212f2c3-f91c-444c-8f3a-ff716c031ec0" />


## Project Structure

```
supadmin/
├── apps/
│   ├── web/        # Main dashboard (port 3030)
│   ├── landing/    # Marketing site (port 3000)
│   └── docs/       # Documentation (port 3001)
└── packages/
    ├── lib/        # Shared utilities
    ├── hooks/      # React hooks
    ├── types/      # TypeScript definitions
    └── ui/         # UI components
```

## Getting Started

**Requirements:** Node.js 18+, pnpm

```bash
git clone https://github.com/JeremyFabrikapp/supadmin.git
cd supadmin
pnpm install
pnpm dev
```

Then open http://localhost:3030 and connect to your Supabase project.

## Authentication Modes

**Service Role Key (local dev only)**
- Bypasses RLS, full database access
- Safe for localhost, never expose publicly
- For new Supabase projects with `sb_secret_*` keys: provide your JWT Secret in the UI

**Anon Key + User Auth**
- Respects RLS policies
- Requires user login
- Safe for hosted deployments

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Zustand (state)
- TanStack Query (data fetching)
- Vercel AI SDK + Anthropic

## Development

```bash
pnpm dev          # Start all apps
pnpm dev:web      # Dashboard only
pnpm build        # Production build
pnpm lint         # Lint check
pnpm check-types  # Type check
```

No environment variables needed for local development—credentials are entered through the UI.

## Security

Credentials are stored in browser localStorage (base64 encoded). Your keys only leave the browser to connect to your Supabase instance.

**Risk:** XSS attacks can steal credentials from localStorage. If you're using the service_role key, this means full database access for an attacker.

**Recommendations:**
- Use service_role key only on localhost
- Use anon key + user auth for any hosted deployment
- Never commit keys to version control

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[Elastic License 2.0](LICENSE) — free for personal and internal business use, but not for providing as a hosted service to third parties.
