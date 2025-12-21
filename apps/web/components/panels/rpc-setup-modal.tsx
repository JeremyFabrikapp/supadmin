"use client"

import { useState } from "react"
import { Copy, Check, AlertCircle, Database, Code2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@supadmin/ui/dialog"
import { Button } from "@supadmin/ui/button"

interface RpcFunction {
  name: string
  sql: string
}

interface RpcSetupModalProps {
  isOpen: boolean
  onClose: () => void
  rpcFunction: RpcFunction
  onConfirmCreated: () => void
}

export function RpcSetupModal({
  isOpen,
  onClose,
  rpcFunction,
  onConfirmCreated,
}: RpcSetupModalProps) {
  const [copied, setCopied] = useState(false)

  const handleCopySQL = async () => {
    await navigator.clipboard.writeText(rpcFunction.sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleConfirm = () => {
    onConfirmCreated()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Configuration de la fonction RPC requise
          </DialogTitle>
          <DialogDescription>
            Cette requête contient des agrégations ou GROUP BY qui nécessitent
            une fonction PostgreSQL.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Alerte d'information */}
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <p className="font-medium text-amber-900">
                  Pourquoi cette étape est nécessaire ?
                </p>
                <p className="text-amber-700">
                  L'API REST de Supabase ne supporte pas les agrégations SQL
                  directes. Nous devons créer une fonction PostgreSQL pour
                  exécuter cette requête.
                </p>
              </div>
            </div>
          </div>

          {/* Informations sur la fonction */}
          <div className="space-y-2">
            <div className="text-sm">
              <span className="font-medium">Nom de la fonction :</span>{" "}
              <code className="px-2 py-1 bg-gray-100 rounded text-xs">
                {rpcFunction.name}()
              </code>
            </div>
            <div className="text-sm text-gray-600">
              Cette fonction sera créée dans votre base de données Supabase.
            </div>
          </div>

          {/* Instructions étape par étape */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Instructions :</h3>

            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                  1
                </div>
                <div className="text-sm">
                  <p className="font-medium">Copiez le script SQL</p>
                  <p className="text-gray-600 text-xs mt-1">
                    Cliquez sur le bouton "Copier le script" ci-dessous
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                  2
                </div>
                <div className="text-sm">
                  <p className="font-medium">
                    Ouvrez le SQL Editor de Supabase
                  </p>
                  <p className="text-gray-600 text-xs mt-1">
                    Dashboard → SQL Editor → New Query
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                  3
                </div>
                <div className="text-sm">
                  <p className="font-medium">Collez et exécutez le script</p>
                  <p className="text-gray-600 text-xs mt-1">
                    Collez le script copié et cliquez sur "Run"
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
                  4
                </div>
                <div className="text-sm">
                  <p className="font-medium">Confirmez la création</p>
                  <p className="text-gray-600 text-xs mt-1">
                    Une fois la fonction créée, cliquez sur "J'ai créé la
                    fonction"
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Script SQL avec bouton copier */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium flex items-center gap-2">
                <Code2 className="h-4 w-4" />
                Script PostgreSQL
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopySQL}
                className="h-8"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 mr-1" />
                    Copié !
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 mr-1" />
                    Copier le script
                  </>
                )}
              </Button>
            </div>

            <div className="relative">
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs overflow-x-auto max-h-96 overflow-y-auto">
                <code>{rpcFunction.sql}</code>
              </pre>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button
              onClick={handleConfirm}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Check className="h-4 w-4 mr-2" />
              J'ai créé la fonction
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
