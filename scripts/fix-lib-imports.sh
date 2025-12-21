#!/bin/bash
cd /Users/jeremy/Code/products/personal/supadmin

echo "Fixing imports in packages/lib..."

# Fix all @/ imports in lib
find packages/lib/src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' \
  -e 's|from "@/types/|from "@supadmin/types/|g' \
  -e 's|from "@/lib/stores/connection-store"|from "../stores/connection-store"|g' \
  -e 's|from "@/lib/utils/project-storage"|from "../utils/project-storage"|g' \
  -e 's|from "@/lib/utils/database-credentials"|from "../utils/database-credentials"|g' \
  -e 's|from "../../types/|from "@supadmin/types/|g' \
  {} \;

echo "✅ Fixed lib imports"
