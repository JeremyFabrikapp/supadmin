# Dockerfile for Cloud Build with pre-built files
FROM node:24.5.0-alpine AS runner

WORKDIR /app

# Install necessary tools for production
RUN apk --no-cache add curl

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy all pre-built files from build context
COPY --chown=nextjs:nodejs . .

# Copy static files for Next.js standalone
# Static assets need to be in .next/static relative to the standalone server
COPY --chown=nextjs:nodejs apps/agentik/db-dashboard/.next/static /app/apps/agentik/db-dashboard/.next/standalone/out/full/apps/agentik/db-dashboard/.next/static
# Public files need to be in public relative to the standalone server
COPY --chown=nextjs:nodejs apps/agentik/db-dashboard/public /app/apps/agentik/db-dashboard/.next/standalone/out/full/apps/agentik/db-dashboard/public

USER nextjs
WORKDIR /app/apps/agentik/db-dashboard

# Environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0

EXPOSE 8080

# Healthcheck - Cloud Run sets PORT env var
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=5 \
  CMD curl -f http://localhost:${PORT:-8080}/ || exit 1

# Start the application - Cloud Run provides PORT env var
CMD ["sh", "-c", "PORT=${PORT:-8080} node .next/standalone/out/full/apps/agentik/db-dashboard/server.js"]
