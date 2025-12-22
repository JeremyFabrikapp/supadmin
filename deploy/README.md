# Deployment Guide

This directory contains the deployment configuration and scripts for deploying Supadmin apps to Google Cloud Platform (GCP) Cloud Run.

## Overview

The deployment system supports deploying three Next.js applications:
- **web**: Main dashboard application (`@supadmin/web`)
- **docs**: Documentation site (`@supadmin/docs`)
- **landing**: Landing page (`@supadmin/landing`)

All apps are configured with Next.js standalone output mode for optimal Docker container sizes.

## Prerequisites

1. **GCP Account & Project**: Active GCP project with billing enabled
2. **gcloud CLI**: [Install](https://cloud.google.com/sdk/docs/install) and authenticate
3. **Docker**: Required for local testing
4. **direnv**: (Optional but recommended) [Install](https://direnv.net/) for environment variable management
5. **Node.js & pnpm**: For building locally

## Setup

### 1. Configure Environment Variables

Copy the example environment file:

```bash
cp .envrc.example .envrc
```

Edit `.envrc` and set your values:

```bash
# Required
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="europe-west1"
export GCP_REPO_NAME="supadmin"

# Optional
export GCP_WORKER_POOL="BuilderPool"
export GCP_VPC_CONNECTOR_NAME="your-vpc-connector"
export MIN_INSTANCES="0"
export MAX_INSTANCES="10"
export CPU_LIMIT="1"
export MEMORY_LIMIT="2Gi"
export CONCURRENCY="80"
export TIMEOUT="600"
```

If using direnv, allow the configuration:

```bash
direnv allow
```

Otherwise, source it manually before deploying:

```bash
source .envrc
```

### 2. Enable GCP APIs

```bash
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com
```

### 3. Authenticate gcloud

```bash
gcloud auth login
gcloud config set project $GCP_PROJECT_ID
```

## Deployment

### Quick Deploy

Deploy any app to production:

```bash
# Deploy web app (main dashboard)
./deploy/deploy.sh web production

# Deploy docs
./deploy/deploy.sh docs production

# Deploy landing page
./deploy/deploy.sh landing production
```

Deploy to test environment:

```bash
./deploy/deploy.sh web test
```

### Using npm Scripts

From the project root:

```bash
# Deploy web app
npm run deploy:web

# Deploy docs
npm run deploy:docs

# Deploy landing page
npm run deploy:landing

# Deploy to test environment
npm run deploy:web:test
```

## Architecture

### Build Process

The deployment uses a multi-stage approach:

1. **Turbo Prune**: Extracts only the necessary workspace dependencies for the target app
2. **pnpm Install**: Installs dependencies in the pruned workspace
3. **Build**: Builds the app in standalone mode
4. **Docker Build**: Creates an optimized Docker image with the standalone output
5. **Push**: Pushes to GCP Artifact Registry
6. **Deploy**: Deploys to Cloud Run

### Files

- [`cloudbuild.yaml`](./cloudbuild.yaml): GCP Cloud Build configuration (parameterized)
- [`Dockerfile`](./Dockerfile): Multi-stage Docker build (supports all apps via build args)
- [`deploy.sh`](./deploy.sh): Main deployment script (factorized for all apps)

### Next.js Standalone Output

All apps use `output: "standalone"` in their next.config file. This creates a minimal production build with:

- Bundled Node.js server
- Only necessary dependencies
- Optimized static assets
- Reduced container size

The Dockerfile copies:
1. The standalone server directory
2. Static assets (`.next/static`)
3. Public files (`public/`)

## Configuration

### Environment-Specific Settings

Each app can have environment-specific `.env` files:

- `apps/web/.env.production`
- `apps/web/.env.test`
- `apps/docs/.env.production`
- etc.

These are checked but not required by the deployment script.

### Service Configuration

Customize service settings via environment variables in `.envrc`:

| Variable | Default | Description |
|----------|---------|-------------|
| `MIN_INSTANCES` | 0 | Minimum Cloud Run instances |
| `MAX_INSTANCES` | 10 | Maximum Cloud Run instances |
| `CPU_LIMIT` | 1 | CPU allocation (cores) |
| `MEMORY_LIMIT` | 2Gi | Memory allocation |
| `CONCURRENCY` | 80 | Concurrent requests per instance |
| `TIMEOUT` | 600 | Request timeout (seconds) |

### Cloud Build Substitutions

The [`cloudbuild.yaml`](./cloudbuild.yaml) accepts these substitutions:

- `_REGION`: GCP region
- `_REPO_NAME`: Artifact Registry repository
- `_SERVICE_NAME`: Cloud Run service name
- `_PACKAGE_NAME`: npm package name (e.g., `@supadmin/web`)
- `_APP_PATH`: App directory path (e.g., `apps/web`)
- `_IMAGE_TAG`: Docker image tag
- `_WORKER_POOL`: (Optional) Cloud Build worker pool

## Troubleshooting

### Check Build Logs

```bash
gcloud builds list --limit=5
gcloud builds log <BUILD_ID>
```

### Check Service Status

```bash
gcloud run services describe web --region=$GCP_REGION
```

### View Service Logs

```bash
gcloud run services logs read web --region=$GCP_REGION --limit=50
```

### Test Local Build

Before deploying, test the build locally:

```bash
# Build the app
pnpm build --filter="@supadmin/web"

# Check standalone output
ls -la apps/web/.next/standalone/

# Test Docker build (from project root)
docker build \
  --build-arg APP_PATH=apps/web \
  -f deploy/Dockerfile \
  -t test-web \
  .

# Run locally
docker run -p 8080:8080 test-web
```

### Common Issues

#### "GCP_PROJECT_ID not set"

Make sure your `.envrc` file is sourced or direnv is installed and allowed.

#### "No standalone directory found"

Ensure the app's `next.config` includes `output: "standalone"`.

#### "Cannot find server.js"

The standalone build may have failed. Check the build logs in Cloud Build.

#### "Permission denied"

Make the deploy script executable:

```bash
chmod +x deploy/deploy.sh
```

## Security Notes

- The `.envrc` file contains sensitive configuration and is gitignored
- Use GCP Secret Manager for sensitive runtime environment variables
- Services are deployed with `--allow-unauthenticated` by default
- Consider using Cloud Armor for DDoS protection
- Enable VPC connector for private resource access

## Cost Optimization

- Set `MIN_INSTANCES=0` to scale to zero when idle
- Use `--min-instances=1` for production to avoid cold starts
- Monitor usage in GCP Console
- Consider Cloud Run's pricing tiers

## Additional Resources

- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Next.js Standalone Output](https://nextjs.org/docs/advanced-features/output-file-tracing)
- [Cloud Build Documentation](https://cloud.google.com/build/docs)
- [Artifact Registry Documentation](https://cloud.google.com/artifact-registry/docs)
