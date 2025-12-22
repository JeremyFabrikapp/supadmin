#!/bin/bash
# Factorized deployment script for Supadmin apps on GCP Cloud Run
# Supports: web, docs, landing
# Usage: ./deploy.sh <app> [environment]
#   app: web, docs, or landing
#   environment: production or test (default: production)

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Parse arguments
APP_NAME=${1:-"web"}
ENVIRONMENT=${2:-"production"}

# Validate app name
if [[ "$APP_NAME" != "web" && "$APP_NAME" != "docs" && "$APP_NAME" != "landing" ]]; then
    echo -e "${RED}Error: App must be 'web', 'docs', or 'landing'${NC}"
    echo -e "${YELLOW}Usage: $0 <app> [environment]${NC}"
    exit 1
fi

# Validate environment
if [[ "$ENVIRONMENT" != "production" && "$ENVIRONMENT" != "test" ]]; then
    echo -e "${RED}Error: Environment must be 'production' or 'test'${NC}"
    echo -e "${YELLOW}Usage: $0 <app> [environment]${NC}"
    exit 1
fi

echo -e "${BLUE}=== Deploying Supadmin ${APP_NAME} to GCP Cloud Run (${ENVIRONMENT}) ===${NC}"

# Load environment variables from .envrc if it exists
if [ -f ".envrc" ]; then
    echo -e "${YELLOW}Loading environment variables from .envrc...${NC}"
    set +e  # Temporarily disable exit on error for sourcing
    source .envrc
    set -e  # Re-enable exit on error
fi

# App-specific configuration
case "$APP_NAME" in
    web)
        PACKAGE_NAME="@supadmin/web"
        APP_PATH="apps/web"
        DEFAULT_PORT=3030
        ;;
    docs)
        PACKAGE_NAME="@supadmin/docs"
        APP_PATH="apps/docs"
        DEFAULT_PORT=3001
        ;;
    landing)
        PACKAGE_NAME="@supadmin/landing"
        APP_PATH="apps/landing"
        DEFAULT_PORT=3000
        ;;
esac

# GCP Configuration - read from environment variables
PROJECT_ID=${GCP_PROJECT_ID}
REGION=${GCP_REGION:-"europe-west1"}
REPO_NAME=${GCP_REPO_NAME:-"supadmin"}

# Validate required environment variables
if [ -z "$PROJECT_ID" ]; then
    echo -e "${RED}Error: GCP_PROJECT_ID environment variable is not set${NC}"
    echo -e "${YELLOW}Please set it in your .envrc file or export it${NC}"
    exit 1
fi

# Service name depends on environment
if [ "$ENVIRONMENT" = "production" ]; then
    SERVICE_NAME="supadmin-${APP_NAME}"
else
    SERVICE_NAME="supadmin-${APP_NAME}-test"
fi

VPC_CONNECTOR_NAME=${GCP_VPC_CONNECTOR_NAME}
WORKER_POOL=${GCP_WORKER_POOL}
IMAGE_NAME="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO_NAME/$SERVICE_NAME"
IMAGE_TAG=${IMAGE_TAG:-"latest"}
FULL_IMAGE_NAME="$IMAGE_NAME:$IMAGE_TAG"

# Service configuration
MIN_INSTANCES=${MIN_INSTANCES:-0}
MAX_INSTANCES=${MAX_INSTANCES:-10}
CPU_LIMIT=${CPU_LIMIT:-"1"}
MEMORY_LIMIT=${MEMORY_LIMIT:-"2Gi"}
CONCURRENCY=${CONCURRENCY:-80}
TIMEOUT=${TIMEOUT:-600}

echo -e "${YELLOW}Deployment configuration:${NC}"
echo -e "${GREEN}App:${NC} $APP_NAME"
echo -e "${GREEN}Package:${NC} $PACKAGE_NAME"
echo -e "${GREEN}Path:${NC} $APP_PATH"
echo -e "${GREEN}Environment:${NC} $ENVIRONMENT"
echo -e "${GREEN}Project:${NC} $PROJECT_ID"
echo -e "${GREEN}Region:${NC} $REGION"
echo -e "${GREEN}Service:${NC} $SERVICE_NAME"
echo -e "${GREEN}Image:${NC} $FULL_IMAGE_NAME"
if [ -n "$VPC_CONNECTOR_NAME" ]; then
  echo -e "${GREEN}VPC Connector:${NC} $VPC_CONNECTOR_NAME (egress: all-traffic)"
else
  echo -e "${GREEN}VPC Connector:${NC} Not configured (public internet only)"
fi

# Verify we are in project root
if [ ! -f "$APP_PATH/package.json" ]; then
    echo -e "${RED}Error: This script must be executed from the project root${NC}"
    echo -e "${RED}Cannot find $APP_PATH/package.json${NC}"
    exit 1
fi

# Check for environment file
if [ "$ENVIRONMENT" = "production" ]; then
    ENV_FILE="$APP_PATH/.env.production"
else
    ENV_FILE="$APP_PATH/.env.test"
fi

if [ ! -f "$ENV_FILE" ]; then
    echo -e "${YELLOW}Warning: Environment file '$ENV_FILE' not found.${NC}"
    echo -e "${YELLOW}Deployment will continue without app-specific environment file.${NC}"
fi

# Confirm deployment
read -p "Continue with deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${RED}Deployment cancelled${NC}"
    exit 1
fi

# Configure GCP project
echo -e "${YELLOW}Configuring GCP project...${NC}"
gcloud config set project $PROJECT_ID

# Configure Docker for Artifact Registry
echo -e "${YELLOW}Configuring Docker for Artifact Registry...${NC}"
gcloud auth configure-docker $REGION-docker.pkg.dev --quiet

# Check and create Artifact Registry repository if needed
echo -e "${YELLOW}Checking Artifact Registry repository...${NC}"
if ! gcloud artifacts repositories describe $REPO_NAME --location=$REGION &>/dev/null; then
    echo -e "${YELLOW}Creating Artifact Registry repository $REPO_NAME...${NC}"
    gcloud artifacts repositories create $REPO_NAME \
        --repository-format=docker \
        --location=$REGION \
        --description="Docker repository for Supadmin apps"
    echo -e "${GREEN}Repository $REPO_NAME created successfully${NC}"
else
    echo -e "${GREEN}Repository $REPO_NAME already exists${NC}"
fi

# Build and push Docker image with Cloud Build
echo -e "${YELLOW}Building and pushing Docker image with Cloud Build...${NC}"
gcloud builds submit . \
    --config=deploy/cloudbuild.yaml \
    --region=$REGION \
    --substitutions="_REGION=$REGION,_REPO_NAME=$REPO_NAME,_SERVICE_NAME=$SERVICE_NAME,_IMAGE_TAG=$IMAGE_TAG,_PACKAGE_NAME=$PACKAGE_NAME,_APP_PATH=$APP_PATH"

# Check if service exists
SERVICE_EXISTS=$(gcloud run services list --region=$REGION --format='value(metadata.name)' | grep -c "^$SERVICE_NAME$" || true)

if [ "$SERVICE_EXISTS" -eq 0 ]; then
    echo -e "${YELLOW}Creating new Cloud Run service...${NC}"
    
    # Build deployment command
    DEPLOY_CMD="gcloud run deploy $SERVICE_NAME \
        --image=$FULL_IMAGE_NAME \
        --region=$REGION \
        --platform=managed \
        --allow-unauthenticated \
        --cpu=$CPU_LIMIT \
        --memory=$MEMORY_LIMIT \
        --concurrency=$CONCURRENCY \
        --timeout=$TIMEOUT \
        --min-instances=$MIN_INSTANCES \
        --max-instances=$MAX_INSTANCES \
        --execution-environment=gen2 \
        --port=8080"
    
    # Add VPC connector and egress if configured
    if [ -n "$VPC_CONNECTOR_NAME" ]; then
        DEPLOY_CMD="$DEPLOY_CMD --vpc-connector=$VPC_CONNECTOR_NAME --vpc-egress=all-traffic"
    fi
    
    # Execute deployment
    eval $DEPLOY_CMD
        
    echo -e "${GREEN}Cloud Run service $SERVICE_NAME created successfully${NC}"
else
    echo -e "${YELLOW}Updating existing Cloud Run service...${NC}"
    
    # Build update command
    UPDATE_CMD="gcloud run deploy $SERVICE_NAME \
        --image=$FULL_IMAGE_NAME \
        --region=$REGION \
        --platform=managed \
        --port=8080"
    
    # Handle VPC configuration
    if [ -n "$VPC_CONNECTOR_NAME" ]; then
        # VPC connector is configured, add it
        UPDATE_CMD="$UPDATE_CMD --vpc-connector=$VPC_CONNECTOR_NAME --vpc-egress=all-traffic"
    else
        # VPC connector not configured, explicitly clear it
        UPDATE_CMD="$UPDATE_CMD --clear-vpc-connector"
    fi
    
    # Execute update
    eval $UPDATE_CMD
        
    echo -e "${GREEN}Cloud Run service $SERVICE_NAME updated successfully${NC}"
fi

# Get service URL
SERVICE_URL=$(gcloud run services describe $SERVICE_NAME --region=$REGION --format='value(status.url)')

# Wait for service to be ready
echo -e "${YELLOW}Checking service status...${NC}"
sleep 10

# Health check
echo -e "${YELLOW}Testing service health...${NC}"
if curl -f "$SERVICE_URL/" &>/dev/null; then
    echo -e "${GREEN}✓ Service is online and functional${NC}"
else
    echo -e "${YELLOW}⚠ Service is deployed but endpoint / is not accessible${NC}"
    echo -e "${YELLOW}This may be normal if the service is still starting up${NC}"
fi

# Configure IAM policies
echo -e "${YELLOW}Configuring IAM policies...${NC}"
gcloud run services add-iam-policy-binding $SERVICE_NAME \
    --region=$REGION \
    --member="allUsers" \
    --role="roles/run.invoker" \
    --quiet || echo -e "${YELLOW}IAM policy already configured${NC}"

# Final summary
echo -e "\n${BLUE}=== Deployment completed successfully ===${NC}"
echo -e "${GREEN}App:${NC} $APP_NAME"
echo -e "${GREEN}Environment:${NC} $ENVIRONMENT"
echo -e "${GREEN}Service URL:${NC} $SERVICE_URL"
echo -e "${GREEN}Deployed image:${NC} $FULL_IMAGE_NAME"
echo -e "${GREEN}Region:${NC} $REGION"
echo -e "${GREEN}Configuration:${NC}"
echo -e "  - CPU: $CPU_LIMIT"
echo -e "  - Memory: $MEMORY_LIMIT"
echo -e "  - Min/Max instances: $MIN_INSTANCES/$MAX_INSTANCES"
echo -e "  - Concurrency: $CONCURRENCY"
echo -e "  - Timeout: ${TIMEOUT}s"

echo -e "\n${BLUE}Useful commands:${NC}"
echo -e "${YELLOW}View logs:${NC}"
echo -e "  gcloud run services logs read $SERVICE_NAME --region=$REGION"
echo -e "${YELLOW}Update environment variables:${NC}"
echo -e "  gcloud run services update $SERVICE_NAME --region=$REGION --set-env-vars=\"KEY=VALUE\""
echo -e "${YELLOW}Scale service:${NC}"
echo -e "  gcloud run services update $SERVICE_NAME --region=$REGION --min-instances=1 --max-instances=20"

echo -e "\n${GREEN}The $APP_NAME app is now deployed and accessible at:${NC}"
echo -e "${BLUE}$SERVICE_URL${NC}"
