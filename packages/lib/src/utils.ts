import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatSql } from "./utils/sql-formatter"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats SQL queries using the sql-formatter library
 */
export function formatSQL(sql: string): string {
  if (!sql) return ""
  return formatSql(sql)
}
