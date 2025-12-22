# SupAdmin - Supabase Database Administration Dashboard

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)

> 🚀 **SupAdmin** is a modern, interactive dashboard for exploring and managing your Supabase databases with support for multiple authentication modes and AI-powered assistance.

## 📁 Monorepo Structure

```
supadmin/
├── apps/
│   ├── web/        # Dashboard app (localhost:3030)
│   ├── landing/    # Marketing site (localhost:3000)
│   └── docs/       # Documentation (localhost:3001)
└── packages/
    ├── lib/        # Shared utilities
    ├── hooks/      # React hooks
    └── types/      # TypeScript types
```

## ✨ Features

- 🔐 **Flexible Authentication** - Supports both anon key and service_role key modes
- 🤖 **AI Assistant Integration** - Built-in AI chat for database queries and assistance
- 📊 **Interactive Data Grid** - Advanced data visualization and editing capabilities
- 🗄️ **Schema Explorer** - Comprehensive database schema navigation
- 🔍 **SQL Editor** - Powerful SQL query editor with syntax highlighting and formatting
- 📈 **Dashboard Builder** - Create custom panels and visualizations
- 🛡️ **RLS Support** - Full Row Level Security compatibility
- 🎨 **Modern UI** - Beautiful interface built with React, Tailwind CSS, and shadcn/ui
- 🔄 **Real-time Updates** - Live data synchronization
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun
- Supabase project

### Installation

```bash
# Clone the repository
git clone https://github.com/JeremyFabrikapp/supadmin.git
cd supadmin

# Install dependencies
pnpm install

# Start all apps (dashboard, landing, docs)
pnpm dev

# Or start specific app
pnpm dev:web      # Dashboard only (port 3030)
pnpm dev:landing  # Landing page only (port 3000)
pnpm dev:docs     # Documentation only (port 3001)
```

Access points:
- **Dashboard**: [http://localhost:3030](http://localhost:3030)
- **Landing**: [http://localhost:3000](http://localhost:3000)
- **Docs**: [http://localhost:3001](http://localhost:3001)

## 🔑 Authentication Modes

### Mode 1: Service Role Key (Admin - Local Only)

> ⚠️ **IMPORTANT**: This mode should ONLY be used for local development!

- **Key**: Service Role Key (JWT format `eyJ...` or with JWT Secret for `sb_secret_*`)
- **Authentication**: Not required
- **Access**: FULL (bypasses RLS)
- **Security**: ⚠️ NEVER expose this key in production

**New Supabase Projects**: If you have `sb_secret_*` keys (which don't work in browsers), provide your JWT Secret to generate a compatible token. [See configuration docs](http://localhost:3001/configuration) for details.

### Mode 2: Anon Key + User Auth (Production Ready)

- **Key**: Anon Public Key (`eyJ...` or `sb_publishable_*`)
- **Authentication**: Email/Password required
- **Access**: Based on RLS policies
- **Security**: ✅ Safe for production deployment

## 🏗️ Architecture

```
supadmin/
├── app/                      # Next.js 13+ App Router
│   ├── (auth)/              # Authentication routes
│   ├── (dashboard)/         # Dashboard routes
│   ├── api/                 # API routes
│   └── globals.css          # Global styles
├── components/
│   ├── dashboard/           # Dashboard components
│   ├── data-grid/           # Data grid components
│   ├── panels/              # Panel components
│   ├── sql-editor/          # SQL editor components
│   ├── ui/                  # UI components (shadcn/ui)
│   └── views/               # View components
├── lib/
│   ├── api/                 # API utilities
│   ├── contexts/            # React contexts
│   ├── panels/              # Panel logic
│   ├── stores/              # State management (Zustand)
│   ├── supabase/            # Supabase utilities
│   └── utils/               # Utility functions
├── hooks/                   # Custom React hooks
├── types/                   # TypeScript type definitions
└── public/                  # Static assets
```

## 🛠️ Development

### Available Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm check-types  # Type checking
```

### Environment Variables

No environment variables required for local development! Credentials are provided through the UI.

### Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Database**: Supabase
- **AI Integration**: Vercel AI SDK + Anthropic
- **Charts**: Recharts
- **Icons**: Lucide React

## 📚 Core Features

### 🤖 AI Assistant

- Natural language to SQL conversion
- Database query assistance
- Schema exploration help
- Real-time conversation context

### 📊 Data Grid

- Sortable and filterable columns
- Inline editing capabilities
- Row selection and batch operations
- Export functionality
- Custom cell renderers

### 🔍 SQL Editor

- Syntax highlighting
- Query formatting
- Auto-completion
- Query history
- Results visualization

### 📈 Dashboard Panels

- Customizable layouts
- Multiple visualization types
- Real-time data updates
- Drag-and-drop interface
- Responsive design

### 🗄️ Schema Explorer

- Interactive database schema
- Table relationships visualization
- Column information and types
- RLS policy indicators

## 🔒 Security

### Local-First Security Model

SupAdmin stores credentials in your browser's `localStorage` (with base64 encoding). This is a **zero-knowledge, local-first architecture** - your keys never leave your machine except to connect to your Supabase instance.

#### Understanding the Risk: XSS = Total Database Compromise

The primary security concern with localStorage is **XSS (Cross-Site Scripting) attacks**. Here's the critical threat model:

**The Attack Chain:**
1. **XSS Injection**: Malicious JavaScript executes in your browser (via compromised dependency, CDN hijack, or browser extension)
2. **Credential Theft**: The attacker's script reads your Service Role key from `localStorage`
3. **"God Mode" Access**: With your Service Role key, the attacker gains **complete, unrestricted database access**

**The Consequences:**
- ✅ Read ALL data from ALL tables (bypasses Row Level Security)
- ✅ Modify or delete ANY data in your database
- ✅ Drop tables, alter schema, change permissions
- ✅ Execute any database function with admin privileges
- ✅ Exfiltrate your entire database or wipe it permanently

**This is total compromise** - one XSS vulnerability on a public domain = your entire database is compromised.

**Common XSS Vectors:**
- Compromised npm packages in your dependencies
- Malicious browser extensions
- Injected scripts on a compromised domain
- CDN compromise or supply chain attacks

#### Security by Environment

**✅ Localhost/Local Development (SAFE)**

- Service Role key is **safe and recommended** for local admin tools
- You control all code running in your browser
- No untrusted JavaScript can execute
- This is the **intended use case** for SupAdmin

**⚠️ Public/Hosted Domain (REQUIRES CAUTION)**

If you deploy SupAdmin to a public domain:

- Only use **Anon Key + User Authentication** mode
- Never use Service Role key on public domains
- Ensure your domain is secure and trusted
- Review all dependencies and third-party scripts
- Consider the XSS attack surface

### Authentication Modes

#### Mode 1: Service Role Key (Admin - Local Use)

- **Recommended for**: Local development and trusted environments
- **Access**: Full database access (bypasses RLS)
- **Security**: ✅ Safe on localhost, ⚠️ Never on public domains
- **Best for**: Database administration and development

#### Mode 2: Anon Key + User Auth (Multi-User Ready)

- **Recommended for**: Hosted deployments and production use
- **Access**: RLS-protected, user-scoped data
- **Security**: ✅ Safe for public deployment
- **Best for**: End-user applications and multi-tenant systems

### Security Best Practices

- ✅ Use Service Role locally for full admin capabilities
- ❌ Never commit API keys to version control
- ❌ Never deploy Service Role keys to public domains
- ✅ Use environment-appropriate authentication modes
- ✅ Regularly rotate your API keys
- ✅ Monitor your Supabase project for unusual activity

## 🤝 Contributing

We love contributions! Please read our [Contributing Guide](CONTRIBUTING.md) for details on:

- Code of Conduct
- Development setup
- Pull request process
- Coding standards
- Issue reporting

### Quick Contribution Steps

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Roadmap

- [ ] Multi-project support
- [ ] Advanced analytics
- [ ] Plugin system
- [ ] Mobile app
- [ ] Team collaboration features
- [ ] Advanced security features
- [ ] Performance monitoring

## 🐛 Troubleshooting

### Common Issues

1. **"Could not find table" error**
   - Ensure correct Supabase URL
   - Verify API key permissions
   - Check table existence

2. **Authentication failures**
   - Verify credentials
   - Check auth configuration
   - Ensure RLS policies are set

3. **Connection issues**
   - Check network connectivity
   - Verify Supabase project status
   - Validate API keys

For more troubleshooting, check our [Wiki](https://github.com/JeremyFabrikapp/supadmin/wiki).

## 📄 License

This project is licensed under the Elastic License 2.0.

You are free to use, modify, and distribute this software for personal and internal business use. However, you may not provide the software as a hosted or managed service to third parties.

See the [LICENSE](LICENSE) file for full terms.

## 🙏 Acknowledgments

- [Supabase](https://supabase.com) for the amazing database platform
- [Vercel](https://vercel.com) for the hosting and deployment platform
- [Vercel AI SDK](https://sdk.vercel.ai) for the AI integration toolkit
- [shadcn/ui](https://ui.shadcn.com) for the beautiful UI components
- [Radix UI](https://www.radix-ui.com) for the accessible UI primitives
- [Tailwind CSS](https://tailwindcss.com) for the utility-first CSS framework
- [Assistant UI](https://www.assistant-ui.com/) for the AI chat interface components
- [TanStack Query](https://tanstack.com/query) for powerful data synchronization
- [Zustand](https://github.com/pmndrs/zustand) for simple state management
- [Recharts](https://recharts.org) for beautiful data visualizations
- [Lucide](https://lucide.dev) for the icon library

## 📞 Support

- 📖 [Documentation](https://github.com/JeremyFabrikapp/supadmin/wiki)
- 🐛 [Report Issues](https://github.com/JeremyFabrikapp/supadmin/issues)
- 💬 [Discussions](https://github.com/JeremyFabrikapp/supadmin/discussions)
- 📧 [Email Support](mailto:support@supadmin.co)

---

<div align="center">

**⭐ Star this repo if it helped you!**

Made with ❤️ by the SupAdmin team

</div>
