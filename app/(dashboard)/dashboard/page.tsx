"use client"

import { useSearchParams } from "next/navigation"
import { Database, Loader2, AlertCircle } from "lucide-react"
import { useSchema } from "../../../hooks/use-schema"
import { DataGrid } from "../../../components/data-grid/data-grid"
import { Button } from "../../../components/ui/button"

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const tableName = searchParams.get("table")
  const { data: schema, isLoading, error, refetch } = useSchema()

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="h-6 w-6" />
          <h2 className="text-lg font-semibold">Erreur de chargement</h2>
        </div>
        <p className="text-muted-foreground">
          Impossible de charger le schéma de la base de données.
        </p>
        <Button onClick={() => refetch()}>Réessayer</Button>
      </div>
    )
  }

  if (!tableName) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-4 text-center text-muted-foreground">
        <div className="bg-muted/50 p-4 rounded-full mb-4">
          <Database className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-1">
          Sélectionnez une table
        </h2>
        <p className="text-sm max-w-sm">
          Utilisez le menu latéral pour naviguer entre les tables de votre base
          de données.
        </p>
      </div>
    )
  }

  const table = schema?.tables.find(t => t.name === tableName)

  if (!table) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="h-6 w-6" />
          <h2 className="text-lg font-semibold">Table introuvable</h2>
        </div>
        <p className="text-muted-foreground">
          La table "{tableName}" n'existe pas dans le schéma actuel.
        </p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      <DataGrid table={table} />
    </div>
  )
}
