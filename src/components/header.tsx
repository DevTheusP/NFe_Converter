import { FileSpreadsheet, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { DonationModal } from '@/components/donation-modal'

export function Header() {
    const [showDonationModal, setShowDonationModal] = useState(false)

    return (
        <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-2 rounded-lg text-white">
                        <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white">
                        NFe <span className="text-blue-500">Converter</span>
                    </span>
                </div>

                <div className="flex items-center gap-4">

                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => setShowDonationModal(true)}
                        className="bg-pink-600 hover:bg-pink-700 text-white font-medium border-0 hidden"
                    >
                        <Heart className="w-4 h-4 mr-2 fill-current" />
                        Apoiar Projeto
                    </Button>
                </div>
            </div>
            <DonationModal isOpen={showDonationModal} onClose={() => setShowDonationModal(false)} />
        </header>
    )
}
