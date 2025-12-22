#!/bin/bash

echo "Updating imports in packages/hooks..."

# Update database hooks
find packages/hooks/src/database -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "../lib/stores/connection-store"|from "@supadmin/lib/stores"|g' \
  -e 's|from "../lib/stores/|from "@supadmin/lib/stores/|g' \
  -e 's|from "../lib/supabase/client-factory"|from "@supadmin/lib/supabase"|g' \
  -e 's|from "../lib/introspection/schema-parser"|from "@supadmin/lib/introspection"|g' \
  -e 's|from "../types/schema.types"|from "@supadmin/types"|g' \
  -e 's|from "../types/data.types"|from "@supadmin/types"|g' \
  -e 's|from "../types/connection.types"|from "@supadmin/types"|g' \
  -e 's|from "../types/query.types"|from "@supadmin/types"|g' \
  {} \;

# Update conversation hooks
find packages/hooks/src/conversation -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "./use-conversation-store"|from "./use-conversation-store"|g' \
  -e 's|from "../lib/|from "@supadmin/lib/|g' \
  -e 's|from "../types/|from "@supadmin/types/|g' \
  {} \;

# Update data-sources hooks
find packages/hooks/src/data-sources -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "../lib/stores/connection-store"|from "@supadmin/lib/stores"|g' \
  -e 's|from "../lib/supabase/client-factory"|from "@supadmin/lib/supabase"|g' \
  -e 's|from "../types/|from "@supadmin/types/|g' \
  {} \;

# Update panels hooks
find packages/hooks/src/panels -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "../lib/|from "@supadmin/lib/|g' \
  -e 's|from "../types/|from "@supadmin/types/|g' \
  {} \;

# Update auth hooks
find packages/hooks/src/auth -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "../lib/|from "@supadmin/lib/|g' \
  -e 's|from "../types/|from "@supadmin/types/|g' \
  {} \;

# Update storage hooks
find packages/hooks/src/storage -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "../lib/|from "@supadmin/lib/|g' \
  -e 's|from "../types/|from "@supadmin/types/|g' \
  {} \;

echo "✅ Updated hooks imports"

echo "Updating imports in packages/lib..."

# Update lib/stores
find packages/lib/src/stores -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "../../types/connection.types"|from "@supadmin/types"|g' \
  -e 's|from "../../types/|from "@supadmin/types/|g' \
  -e 's|from "../supabase/client-factory"|from "../supabase/client-factory"|g' \
  -e 's|from "../errors/auth-errors"|from "../errors/auth-errors"|g' \
  -e 's|from "../utils/validators"|from "../utils/validators"|g' \
  {} \;

# Update lib/supabase
find packages/lib/src/supabase -name "*.ts" -type f -exec sed -i '' \
  -e 's|from "../../types/connection.types"|from "@supadmin/types"|g' \
  {} \;

echo "✅ Updated lib imports"

echo "All imports updated successfully!"
