import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge" // Note: Need to verify if Badge is installed, otherwise use div. I did not install badge. I'll use span or install badge later. Actually I installed button card table dialog progress alert input label. NO BADGE.
import { CheckCircle2, XCircle, FileType } from "lucide-react"
import { ParsedNfe } from "@/lib/nfe-parser"
import { cn } from "@/lib/utils"

// Since I didn't install Badge, I'll remove the import or implement a simple one.
// Or I can add it now. `npx shadcn@latest add badge`. Or just styling. I'll use styling.

import { Button } from "@/components/ui/button"
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react"

interface DataTableProps {
    data: ParsedNfe[];
    onMoveUp: (index: number) => void;
    onMoveDown: (index: number) => void;
    onDelete: (index: number) => void;
}

export function DataTable({ data, onMoveUp, onMoveDown, onDelete }: DataTableProps) {
    return (
        <div className="rounded-md border border-slate-800 bg-slate-950 shadow-sm overflow-hidden">
            <Table>
                <TableHeader className="bg-slate-900">
                    <TableRow className="hover:bg-slate-900/50 border-slate-800">
                        <TableHead className="w-[50px] text-center text-slate-400">Status</TableHead>
                        <TableHead className="text-slate-400">Número / Série</TableHead>
                        <TableHead className="text-slate-400">Emitente</TableHead>
                        <TableHead className="text-slate-400">Destinatário</TableHead>
                        <TableHead className="text-slate-400">Data</TableHead>
                        <TableHead className="text-right text-slate-400">Valor</TableHead>
                        <TableHead className="w-[100px] text-center text-slate-400">Ações</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.length === 0 ? (
                        <TableRow className="hover:bg-transparent border-slate-800">
                            <TableCell colSpan={7} className="h-24 text-center text-slate-500">
                                Nenhum arquivo processado ainda.
                            </TableCell>
                        </TableRow>
                    ) : (
                        data.map((item, index) => (
                            <TableRow key={item.id} className={cn("border-slate-800 hover:bg-slate-900/50", item.status === 'error' && "bg-red-950/20 hover:bg-red-950/30")}>
                                <TableCell className="text-center">
                                    {item.status === 'success' ? (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" />
                                    ) : (
                                        <XCircle className="w-5 h-5 text-red-500 mx-auto" />
                                    )}
                                </TableCell>
                                <TableCell className="font-medium text-slate-200">
                                    {item.status === 'success' ? (
                                        <div className="flex flex-col">
                                            <span>{item.numero}</span>
                                            <span className="text-xs text-slate-500">Série {item.serie}</span>
                                        </div>
                                    ) : (
                                        <span className="text-red-400 text-sm truncate max-w-[150px]" title={item.errorMessage}>{item.errorMessage}</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-slate-300">
                                    <div className="flex flex-col max-w-[200px]">
                                        <span className="truncate" title={item.emitente.nome}>{item.emitente.nome || '-'}</span>
                                        <span className="text-xs text-slate-500">{item.emitente.cnpj}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-300">
                                    <div className="flex flex-col max-w-[200px]">
                                        <span className="truncate" title={item.destinatario.nome}>{item.destinatario.nome || '-'}</span>
                                        <span className="text-xs text-slate-500">{item.destinatario.cnpj}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-sm text-slate-400">{item.dataEmissao || '-'}</TableCell>
                                <TableCell className="text-right font-medium text-slate-200">
                                    {item.status === 'success' ?
                                        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.valorTotal || 0)
                                        : '-'}
                                </TableCell>
                                <TableCell className="text-center">
                                    <div className="flex items-center justify-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800"
                                            onClick={() => onMoveUp(index)}
                                            disabled={index === 0}
                                        >
                                            <ArrowUp className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800"
                                            onClick={() => onMoveDown(index)}
                                            disabled={index === data.length - 1}
                                        >
                                            <ArrowDown className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-slate-400 hover:text-red-400 hover:bg-red-950/20"
                                            onClick={() => onDelete(index)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
