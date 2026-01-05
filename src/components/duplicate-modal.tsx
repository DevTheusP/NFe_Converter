import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"

interface DuplicateModalProps {
    isOpen: boolean;
    onClose: () => void;
    duplicates: string[];
}

export function DuplicateModal({ isOpen, onClose, duplicates }: DuplicateModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800 text-slate-100">
                <DialogHeader>
                    <div className="mx-auto w-12 h-12 rounded-full bg-orange-900/20 flex items-center justify-center mb-4 border border-orange-900/30">
                        <AlertCircle className="w-6 h-6 text-orange-500" />
                    </div>
                    <DialogTitle className="text-center text-xl text-white">Arquivos Duplicados</DialogTitle>
                    <DialogDescription className="text-center pt-2 text-slate-400">
                        Os seguintes arquivos já foram adicionados e foram ignorados:
                    </DialogDescription>
                </DialogHeader>

                <div className="max-h-[150px] overflow-y-auto bg-slate-900 p-3 rounded-md border border-slate-800 text-sm text-slate-400 space-y-1 my-2">
                    {duplicates.map((name, i) => (
                        <div key={i} className="truncate">• {name}</div>
                    ))}
                </div>

                <DialogFooter className="sm:justify-center">
                    <Button onClick={onClose} variant="secondary" className="w-full bg-slate-800 text-white hover:bg-slate-700 border border-slate-700">
                        Entendi
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
