#!/bin/bash

# Script de test des API Routes RPC
# Utilise curl pour tester les 4 endpoints créés

# Configuration
API_BASE_URL="http://localhost:3030/api"
CONTENT_TYPE="Content-Type: application/json"

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}==================================${NC}"
echo -e "${YELLOW}Test des API Routes RPC${NC}"
echo -e "${YELLOW}==================================${NC}"
echo ""

# Credentials de test (à adapter selon votre config)
read -p "PostgreSQL Host (default: localhost): " PG_HOST
PG_HOST=${PG_HOST:-localhost}

read -p "PostgreSQL Port (default: 5432): " PG_PORT
PG_PORT=${PG_PORT:-5432}

read -p "PostgreSQL Database: " PG_DATABASE
if [ -z "$PG_DATABASE" ]; then
  echo -e "${RED}Database is required${NC}"
  exit 1
fi

read -p "PostgreSQL User: " PG_USER
if [ -z "$PG_USER" ]; then
  echo -e "${RED}User is required${NC}"
  exit 1
fi

read -sp "PostgreSQL Password: " PG_PASSWORD
echo ""
if [ -z "$PG_PASSWORD" ]; then
  echo -e "${RED}Password is required${NC}"
  exit 1
fi

# Construction du JSON credentials
CREDENTIALS=$(cat <<EOF
{
  "host": "$PG_HOST",
  "port": $PG_PORT,
  "database": "$PG_DATABASE",
  "user": "$PG_USER",
  "password": "$PG_PASSWORD",
  "ssl": true
}
EOF
)

echo ""
echo -e "${YELLOW}==================================${NC}"
echo -e "${YELLOW}Test 1: List RPC Functions${NC}"
echo -e "${YELLOW}==================================${NC}"
echo ""

LIST_PAYLOAD=$(cat <<EOF
{
  "credentials": $CREDENTIALS
}
EOF
)

echo "Request:"
echo "$LIST_PAYLOAD" | jq .
echo ""

LIST_RESPONSE=$(curl -s -X POST "$API_BASE_URL/list-rpc-functions" \
  -H "$CONTENT_TYPE" \
  -d "$LIST_PAYLOAD")

echo "Response:"
echo "$LIST_RESPONSE" | jq .
echo ""

# Vérifier si la requête a réussi
if echo "$LIST_RESPONSE" | jq -e '.count' > /dev/null 2>&1; then
  echo -e "${GREEN}✓ List functions OK${NC}"
else
  echo -e "${RED}✗ List functions FAILED${NC}"
fi

echo ""
echo -e "${YELLOW}==================================${NC}"
echo -e "${YELLOW}Test 2: Create RPC Function${NC}"
echo -e "${YELLOW}==================================${NC}"
echo ""

# Requête SQL de test
TEST_QUERY="SELECT count(*) as total_users FROM users WHERE is_active = true"
TEST_PANEL_ID="test-panel-$(date +%s)"

CREATE_PAYLOAD=$(cat <<EOF
{
  "panelId": "$TEST_PANEL_ID",
  "query": "$TEST_QUERY",
  "credentials": $CREDENTIALS
}
EOF
)

echo "Request:"
echo "$CREATE_PAYLOAD" | jq .
echo ""

CREATE_RESPONSE=$(curl -s -X POST "$API_BASE_URL/create-rpc-function" \
  -H "$CONTENT_TYPE" \
  -d "$CREATE_PAYLOAD")

echo "Response:"
echo "$CREATE_RESPONSE" | jq .
echo ""

# Extraire le nom de la fonction
FUNCTION_NAME=$(echo "$CREATE_RESPONSE" | jq -r '.functionName // empty')

if [ -n "$FUNCTION_NAME" ] && echo "$CREATE_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
  echo -e "${GREEN}✓ Create function OK${NC}"
  echo "Function created: $FUNCTION_NAME"
else
  echo -e "${RED}✗ Create function FAILED${NC}"
  # Si la fonction existe déjà, extraire le nom quand même
  FUNCTION_NAME=$(echo "$CREATE_RESPONSE" | jq -r '.functionName // empty')
fi

echo ""
echo -e "${YELLOW}==================================${NC}"
echo -e "${YELLOW}Test 3: Verify RPC Function${NC}"
echo -e "${YELLOW}==================================${NC}"
echo ""

if [ -z "$FUNCTION_NAME" ]; then
  echo -e "${YELLOW}Skipping verify test (no function name)${NC}"
else
  VERIFY_PAYLOAD=$(cat <<EOF
{
  "functionName": "$FUNCTION_NAME",
  "credentials": $CREDENTIALS
}
EOF
)

  echo "Request:"
  echo "$VERIFY_PAYLOAD" | jq .
  echo ""

  VERIFY_RESPONSE=$(curl -s -X POST "$API_BASE_URL/verify-rpc-function" \
    -H "$CONTENT_TYPE" \
    -d "$VERIFY_PAYLOAD")

  echo "Response:"
  echo "$VERIFY_RESPONSE" | jq .
  echo ""

  if echo "$VERIFY_RESPONSE" | jq -e '.exists == true' > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Verify function OK${NC}"
  else
    echo -e "${RED}✗ Verify function FAILED${NC}"
  fi
fi

echo ""
echo -e "${YELLOW}==================================${NC}"
echo -e "${YELLOW}Test 4: Delete RPC Function${NC}"
echo -e "${YELLOW}==================================${NC}"
echo ""

if [ -z "$FUNCTION_NAME" ]; then
  echo -e "${YELLOW}Skipping delete test (no function name)${NC}"
else
  read -p "Do you want to delete the test function? (y/N): " DELETE_CONFIRM
  
  if [ "$DELETE_CONFIRM" = "y" ] || [ "$DELETE_CONFIRM" = "Y" ]; then
    DELETE_PAYLOAD=$(cat <<EOF
{
  "functionName": "$FUNCTION_NAME",
  "credentials": $CREDENTIALS
}
EOF
)

    echo "Request:"
    echo "$DELETE_PAYLOAD" | jq .
    echo ""

    DELETE_RESPONSE=$(curl -s -X POST "$API_BASE_URL/delete-rpc-function" \
      -H "$CONTENT_TYPE" \
      -d "$DELETE_PAYLOAD")

    echo "Response:"
    echo "$DELETE_RESPONSE" | jq .
    echo ""

    if echo "$DELETE_RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
      echo -e "${GREEN}✓ Delete function OK${NC}"
    else
      echo -e "${RED}✗ Delete function FAILED${NC}"
    fi
  else
    echo -e "${YELLOW}Delete test skipped${NC}"
    echo "Function '$FUNCTION_NAME' still exists in database"
  fi
fi

echo ""
echo -e "${YELLOW}==================================${NC}"
echo -e "${YELLOW}Tests completed${NC}"
echo -e "${YELLOW}==================================${NC}"