"use client"

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploadProps {
    onFilesSelected: (files: File[]) => void;
    isProcessing: boolean;
}

export function FileUpload({ onFilesSelected, isProcessing }: FileUploadProps) {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles?.length > 0) {
            onFilesSelected(acceptedFiles);
        }
    }, [onFilesSelected]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/xml': ['.xml'],
            'application/xml': ['.xml']
        },
        disabled: isProcessing
    });

    return (
        <div
            {...getRootProps()}
            className={cn(
                "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 ease-in-out bg-slate-900 hover:bg-slate-800",
                isDragActive ? "border-blue-500 bg-blue-900/10" : "border-slate-800",
                isProcessing ? "opacity-50 cursor-not-allowed" : ""
            )}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
                <div className={cn("p-4 rounded-full bg-slate-800", isDragActive && "bg-blue-900/20")}>
                    <UploadCloud className={cn("w-10 h-10 text-slate-400", isDragActive && "text-blue-500")} />
                </div>
                <div className="space-y-1">
                    <p className="text-lg font-medium text-slate-200">
                        {isDragActive ? "Solte os arquivos aqui" : "Arraste e solte seus XMLs"}
                    </p>
                    <p className="text-sm text-slate-500">
                        ou clique para selecionar arquivos
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 border border-slate-800 px-3 py-1 rounded-full bg-slate-900">
                    <FileText className="w-3 h-3" />
                    Suporta NFe e CTe (.xml)
                </div>
            </div>
        </div>
    )
}
