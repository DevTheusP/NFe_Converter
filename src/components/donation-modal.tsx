import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Heart, Copy, Check } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface DonationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function DonationModal({ isOpen, onClose }: DonationModalProps) {
    const [copied, setCopied] = useState(false)
    const pixKey = "000.000.000-00" // Placeholder

    const handleCopy = () => {
        navigator.clipboard.writeText(pixKey)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800 text-slate-100">
                <DialogHeader>
                    <div className="mx-auto w-12 h-12 rounded-full bg-pink-900/20 flex items-center justify-center mb-4 border border-pink-900/30">
                        <Heart className="w-6 h-6 text-pink-500 fill-current" />
                    </div>
                    <DialogTitle className="text-center text-xl text-white">Apoie o Projeto</DialogTitle>
                    <DialogDescription className="text-center pt-2 text-slate-400">
                        Ferramenta gratuita e sem limites! Se ela te ajudou, considere fazer uma doação de qualquer valor para manter o projeto vivo.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 py-4">
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-slate-300 text-center">Chave Pix (CPF)</p>
                        <div className="flex items-center gap-2 p-2 rounded-md bg-slate-900 border border-slate-800">
                            <code className="flex-1 text-center font-mono text-slate-200">{pixKey}</code>
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={handleCopy}
                                className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800"
                            >
                                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                            </Button>
                        </div>
                        {copied && <p className="text-xs text-emerald-500 text-center font-medium">Copiado!</p>}
                    </div>
                </div>

                <DialogFooter className="sm:justify-center">
                    <Button onClick={onClose} variant="secondary" className="w-full bg-slate-800 text-white hover:bg-slate-700 border border-slate-700">
                        Fechar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
