/**
 * Vérifie si une requête est destructive
 * @param query - La requête SQL à vérifier
 * @returns true si la requête est potentiellement destructive
 */
export function isDestructiveQuery(query: string): boolean {
  const upperQuery = query.trim().toUpperCase()
  return (
    upperQuery.startsWith("DROP") ||
    upperQuery.startsWith("TRUNCATE") ||
    upperQuery.startsWith("DELETE") ||
    upperQuery.includes(" DROP ") ||
    upperQuery.includes(" TRUNCATE ") ||
    upperQuery.includes(" DELETE ")
  )
}
