# Contributing to SupAdmin

Thank you for your interest in contributing to SupAdmin! This guide will help you get started with contributing to the project.

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- pnpm (recommended) or npm/yarn
- Git
- A Supabase project (for testing)
- Basic knowledge of TypeScript, React, and Next.js

### Development Setup

1. **Fork the Repository**
   ```bash
   # Fork the repository on GitHub, then clone your fork
   git clone https://github.com/JeremyFabrikapp/supadmin.git
   cd supadmin
   ```

2. **Install Dependencies**
   ```bash
   pnpm install
   ```

3. **Start Development Server**
   ```bash
   pnpm dev
   ```

4. **Set up your Supabase Project**
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Get your project URL and API keys from Settings → API
   - Use these credentials to test the application

5. **Run Tests and Linting**
   ```bash
   pnpm lint          # Run ESLint
   pnpm check-types   # Run TypeScript type checking
   ```

## 📋 Development Workflow

### Branch Strategy

We use a simplified Git flow:

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Critical fixes

### Creating a Feature Branch

```bash
# Make sure you're on the latest main branch
git checkout main
git pull origin main

# Create and checkout a new feature branch
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b bugfix/your-bug-fix-name
```

### Making Changes

1. **Code Style**: Follow the existing code style and conventions
2. **TypeScript**: Ensure all code is properly typed
3. **Components**: Use existing UI components from `components/ui/`
4. **State Management**: Use Zustand stores for global state
5. **API Calls**: Use the existing API utilities in `lib/api/`

### Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification:

```bash
# Features
git commit -m "feat: add new dashboard panel component"

# Bug fixes
git commit -m "fix: resolve authentication issue on mobile"

# Documentation
git commit -m "docs: update README installation instructions"

# Style changes
git commit -m "style: fix button alignment in sidebar"

# Refactoring
git commit -m "refactor: simplify data grid state management"

# Tests
git commit -m "test: add unit tests for SQL parser"

# Chores
git commit -m "chore: update dependencies"
```

### Submitting Changes

1. **Push your branch**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create a Pull Request**
   - Go to the GitHub repository
   - Click "New Pull Request"
   - Select your feature branch
   - Fill out the PR template
   - Request a review from maintainers

3. **Address Feedback**
   - Respond to reviewer comments
   - Make necessary changes
   - Push updates to your branch

## 🏗️ Project Structure

Understanding the project structure will help you contribute effectively:

```
supadmin/
├── app/                     # Next.js App Router
│   ├── (auth)/             # Authentication routes
│   ├── (dashboard)/        # Dashboard routes
│   ├── api/                # API routes
│   └── globals.css         # Global styles
├── components/             # React components
│   ├── dashboard/          # Dashboard-specific components
│   ├── data-grid/          # Data grid components
│   ├── panels/             # Panel components
│   ├── sql-editor/         # SQL editor components
│   ├── ui/                 # Reusable UI components (shadcn/ui)
│   └── views/              # View components
├── lib/                    # Utilities and configurations
│   ├── api/                # API utilities
│   ├── contexts/           # React contexts
│   ├── panels/             # Panel logic
│   ├── stores/             # Zustand stores
│   ├── supabase/           # Supabase utilities
│   └── utils/              # General utilities
├── hooks/                  # Custom React hooks
├── types/                  # TypeScript type definitions
└── public/                 # Static assets
```

## 🎨 Coding Standards

### TypeScript

- Use strict TypeScript configuration
- Define interfaces for all data structures
- Use proper typing for function parameters and return values
- Avoid `any` type when possible

### React

- Use functional components with hooks
- Follow React best practices
- Use proper dependency arrays in `useEffect`
- Implement proper error boundaries

### CSS/Tailwind

- Use Tailwind CSS for styling
- Follow the existing design system
- Use responsive design patterns
- Ensure accessibility (ARIA labels, keyboard navigation)

### State Management

- Use Zustand for global state
- Keep component state local when possible
- Use React Query for server state
- Implement proper loading and error states

## 🧪 Testing

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

### Writing Tests

- Write unit tests for utility functions
- Test React components with React Testing Library
- Mock external dependencies
- Test error scenarios and edge cases

## 📝 Documentation

### Code Comments

- Comment complex logic
- Document API functions
- Explain non-obvious implementation details
- Use JSDoc for public functions

### README Updates

When adding features:
1. Update the feature list in README.md
2. Add new sections if needed
3. Update screenshots/examples
4. Ensure installation instructions are accurate

### API Documentation

Document new API endpoints:
```typescript
/**
 * Executes a SQL query against the Supabase database
 * @param query - SQL query string to execute
 * @param params - Optional query parameters
 * @returns Promise<QueryResult>
 * @throws {QueryError} When query execution fails
 */
export async function executeQuery(query: string, params?: any[]): Promise<QueryResult>
```

## 🐛 Bug Reports

### Before Creating an Issue

1. Check existing issues for duplicates
2. Ensure you're using the latest version
3. Try to reproduce in a clean environment
4. Check browser console for errors

### Creating a Bug Report

Use the [Bug Report Template](.github/ISSUE_TEMPLATE/bug_report.md) and include:

- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, browser, Node.js version)
- Screenshots if applicable
- Relevant code snippets

## ✨ Feature Requests

### Before Requesting

1. Check if the feature already exists
2. Search for existing feature requests
3. Consider if it fits the project's scope

### Creating a Feature Request

Use the [Feature Request Template](.github/ISSUE_TEMPLATE/feature_request.md) and include:

- Clear problem statement
- Proposed solution
- Alternative approaches considered
- Use cases and benefits
- Implementation ideas (if any)

## 🔍 Code Review Process

### Reviewer Guidelines

1. **Code Quality**: Check for bugs, performance issues, and maintainability
2. **Standards**: Ensure coding standards are followed
3. **Testing**: Verify tests are included and comprehensive
4. **Documentation**: Check if documentation is updated
5. **Security**: Review for security vulnerabilities

### Author Guidelines

1. **Self-Review**: Review your own code before submitting
2. **Small PRs**: Keep pull requests focused and manageable
3. **Tests**: Include tests for new functionality
4. **Documentation**: Update relevant documentation
5. **Responsive**: Respond to review comments promptly

## 🚀 Release Process

Releases are managed by maintainers:

1. **Version Bumping**: Follow semantic versioning
2. **Changelog**: Update CHANGELOG.md
3. **Tags**: Create Git tags for releases
4. **GitHub Release**: Create GitHub release with notes

## 💬 Getting Help

- **Discussions**: Use GitHub Discussions for questions
- **Issues**: Use GitHub Issues for bugs and features
- **Discord**: Join our community Discord (if available)
- **Documentation**: Check the Wiki for detailed guides

## 🏆 Recognition

Contributors are recognized in several ways:

- **Contributors List**: Added to README.md
- **Release Notes**: Mentioned in release notes
- **Community**: Shoutouts in community channels
- **Swag**: Occasional contributor swag (stickers, t-shirts)

## 📄 License

By contributing to SupAdmin, you agree that your contributions will be licensed under the [MIT License](LICENSE).

---

## 🙏 Thank You!

Thank you for taking the time to contribute to SupAdmin! Your contributions help make this project better for everyone.

If you have any questions about contributing, don't hesitate to ask in GitHub Discussions or create an issue.

Happy coding! 🚀
