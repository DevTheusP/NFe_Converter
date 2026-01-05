"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { FileUpload } from "@/components/file-upload"
import { DataTable } from "@/components/data-table"
import { DuplicateModal } from "@/components/duplicate-modal"
import { Button } from "@/components/ui/button"
import { parseNfe, ParsedNfe } from "@/lib/nfe-parser"
import { generateExcel } from "@/lib/excel-generator"
import { Download, Trash2, Loader2, FileSpreadsheet } from "lucide-react"

import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export default function Home() {
  const [data, setData] = useState<ParsedNfe[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [showDuplicateModal, setShowDuplicateModal] = useState(false)
  const [duplicateFiles, setDuplicateFiles] = useState<string[]>([])
  const [detailExport, setDetailExport] = useState(true)

  const handleFilesSelected = async (files: File[]) => {


    setIsProcessing(true)
    const results: ParsedNfe[] = []

    // Parallel processing
    await Promise.all(
      files.map(async (file) => {
        const result = await parseNfe(file)
        results.push(result)
      })
    )

    // Filter Duplicates
    const newUniqueResults: ParsedNfe[] = []
    const duplicatesFound: string[] = []

    results.forEach(newItem => {
      const alreadyExists = data.some(existing => {
        // Success: check by Chave
        if (existing.status === 'success' && newItem.status === 'success') {
          return existing.chave === newItem.chave
        }
        // Error/Fallback: check by FileName + Size/Content approximation or just FileName
        // We can just use FileName for error files
        return existing.fileName === newItem.fileName && existing.status === newItem.status
      })

      if (alreadyExists) {
        duplicatesFound.push(newItem.fileName)
      } else {
        // Check if it's duplicate with another NEW item in this batch?
        // Yes, user might drag 2 copies of same file.
        const duplicateInBatch = newUniqueResults.some(item => {
          if (item.status === 'success' && newItem.status === 'success') {
            return item.chave === newItem.chave
          }
          return item.fileName === newItem.fileName
        })

        if (duplicateInBatch) {
          duplicatesFound.push(newItem.fileName)
        } else {
          newUniqueResults.push(newItem)
        }
      }
    })

    if (duplicatesFound.length > 0) {
      setDuplicateFiles(duplicatesFound)
      setShowDuplicateModal(true)
    }

    if (newUniqueResults.length > 0) {
      setData((prev) => [...prev, ...newUniqueResults])
    }

    setIsProcessing(false)
  }

  const handleMoveUp = (index: number) => {
    if (index === 0) return
    setData(prev => {
      const newData = [...prev]
      const temp = newData[index]
      newData[index] = newData[index - 1]
      newData[index - 1] = temp
      return newData
    })
  }

  const handleMoveDown = (index: number) => {
    setData(prev => {
      if (index === prev.length - 1) return prev
      const newData = [...prev]
      const temp = newData[index]
      newData[index] = newData[index + 1]
      newData[index + 1] = temp
      return newData
    })
  }

  const handleDelete = (index: number) => {
    setData(prev => prev.filter((_, i) => i !== index))
  }

  const handleExport = () => {
    generateExcel(data, detailExport)
  }

  const handleClear = () => {
    setData([])
  }

  const validCount = data.filter(d => d.status === 'success').length
  const errorCount = data.filter(d => d.status === 'error').length

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100 selection:bg-blue-900 selection:text-white">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl space-y-8">

        {/* Intro / Action Area */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Converta suas NFe para Excel
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Processamento seguro e 100% no navegador. Dados criptografados localmente.
            </p>
          </div>

          <div className="max-w-2xl mx-auto shadow-sm">
            <FileUpload
              onFilesSelected={handleFilesSelected}
              isProcessing={isProcessing}
            />
          </div>
        </section>

        {/* Results Area */}
        {data.length > 0 && (
          <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-white">Notas Processadas</h2>
                <div className="flex gap-2 text-sm">
                  {validCount > 0 && <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2.5 py-0.5 rounded-md font-medium">{validCount} Sucesso</span>}
                  {errorCount > 0 && <span className="bg-red-500/10 text-red-500 border border-red-500/20 px-2.5 py-0.5 rounded-md font-medium">{errorCount} Erros</span>}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="flex items-center space-x-2 bg-slate-900/50 px-3 py-2 rounded-md border border-slate-800">
                  <Switch id="detailed-mode" checked={detailExport} onCheckedChange={setDetailExport} />
                  <Label htmlFor="detailed-mode" className="cursor-pointer text-slate-300">Detalhar Itens?</Label>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleClear} disabled={isProcessing} className="bg-transparent text-red-400 hover:text-red-300 hover:bg-red-950/20 border-red-900/50">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Limpar
                  </Button>
                  <Button onClick={handleExport} disabled={validCount === 0 || isProcessing} className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium">
                    {isProcessing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4 mr-2" />
                    )}
                    Baixar Excel
                  </Button>
                </div>
              </div>
            </div>

            <DataTable
              data={data}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onDelete={handleDelete}
            />
          </section>
        )}

      </main>


      <DuplicateModal
        isOpen={showDuplicateModal}
        onClose={() => setShowDuplicateModal(false)}
        duplicates={duplicateFiles}
      />

      <footer className="py-8 text-center text-sm text-slate-500 bg-slate-950 border-t border-slate-900 mt-auto">
        <p>© {new Date().getFullYear()} NFe Converter. Todos os direitos reservados.</p>
        <p className="mt-1 text-slate-600 font-medium">Criado por <span className="text-slate-500 hover:text-white transition-colors cursor-default">Matheus Persch</span></p>
      </footer>
    </div>
  )
}
