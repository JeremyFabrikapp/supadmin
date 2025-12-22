# Dockerfile for Cloud Build with pre-built files
FROM node:24.5.0-alpine AS runner

# Accept build argument for app path
ARG APP_PATH=apps/web

WORKDIR /app

# Make APP_PATH available at runtime
ENV APP_PATH=${APP_PATH}

# Install necessary tools for production
RUN apk --no-cache add curl

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the standalone build output
COPY --chown=nextjs:nodejs ${APP_PATH}/.next/standalone ./

# Copy static assets - Next.js needs these in the correct location
COPY --chown=nextjs:nodejs ${APP_PATH}/.next/static ./${APP_PATH}/.next/static

# Copy public files
COPY --chown=nextjs:nodejs ${APP_PATH}/public ./${APP_PATH}/public

USER nextjs

# Environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0

EXPOSE 8080

# Healthcheck - Cloud Run sets PORT env var
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=5 \
  CMD curl -f http://localhost:${PORT:-8080}/ || exit 1

# Start the application - server.js is in the app directory within standalone
CMD ["sh", "-c", "PORT=${PORT:-8080} node ${APP_PATH}/server.js"]
