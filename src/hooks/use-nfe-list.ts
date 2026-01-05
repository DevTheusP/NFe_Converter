import { useState, useCallback } from "react"
import { ParsedNfe, parseNfe } from "@/lib/nfe-parser"
import { generateExcel } from "@/lib/excel-generator"

export function useNfeList() {
    const [data, setData] = useState<ParsedNfe[]>([])
    const [isProcessing, setIsProcessing] = useState(false)
    const [showDuplicateModal, setShowDuplicateModal] = useState(false)
    const [duplicateFiles, setDuplicateFiles] = useState<string[]>([])
    const [detailExport, setDetailExport] = useState(true)

    const addFiles = useCallback(async (files: File[]) => {
        setIsProcessing(true)
        const results: ParsedNfe[] = []

        // Parse all files in parallel
        await Promise.all(
            files.map(async (file) => {
                const result = await parseNfe(file)
                results.push(result)
            })
        )

        // Filter Duplicates logic
        // We need to access the current 'data' state. 
        // Since we are in a hook using 'data' from closure might be stale if called rapidly, 
        // but for file input change it's usually fine.
        // To be safe we should check against 'prev' in setData, but we need to calculate duplicates to show modal.
        // We will trust the current 'data' scope for the check, or use a functional update if we merged logic potentially.
        // For simplicity and standard React behavior here:

        const newUniqueResults: ParsedNfe[] = []
        const duplicatesFound: string[] = []

        results.forEach(newItem => {
            const alreadyExists = data.some(existing => {
                if (existing.status === 'success' && newItem.status === 'success') {
                    return existing.chave === newItem.chave
                }
                return existing.fileName === newItem.fileName && existing.status === newItem.status
            })

            if (alreadyExists) {
                duplicatesFound.push(newItem.fileName)
            } else {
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
    }, [data])

    const removeFile = useCallback((index: number) => {
        setData(prev => prev.filter((_, i) => i !== index))
    }, [])

    const moveUp = useCallback((index: number) => {
        if (index === 0) return
        setData(prev => {
            const newData = [...prev]
            const temp = newData[index]
            newData[index] = newData[index - 1]
            newData[index - 1] = temp
            return newData
        })
    }, [])

    const moveDown = useCallback((index: number) => {
        setData(prev => {
            if (index === prev.length - 1) return prev
            const newData = [...prev]
            const temp = newData[index]
            newData[index] = newData[index + 1]
            newData[index + 1] = temp
            return newData
        })
    }, [])

    const clearList = useCallback(() => {
        setData([])
    }, [])

    const exportExcel = useCallback(() => {
        generateExcel(data, detailExport)
    }, [data, detailExport])

    return {
        data,
        isProcessing,
        showDuplicateModal,
        setShowDuplicateModal,
        duplicateFiles,
        detailExport,
        setDetailExport,
        addFiles,
        removeFile,
        moveUp,
        moveDown,
        clearList,
        exportExcel
    }
}
