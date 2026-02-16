"use client"

import { useState, useEffect } from "react"
import { HistoryTimeline, HistoryItem } from "@/components/ai/HistoryTimeline"
import { ScanResultCard } from "@/components/ai/ScanResultCard"
import { TreatmentPanel } from "@/components/ai/TreatmentPanel"
import { getPlantScans } from "@/lib/storage"
import { ShieldCheck, ArrowLeft, Loader2, Search } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"

export default function HistoryPage() {
    const [scans, setScans] = useState<HistoryItem[]>([])
    const [filteredScans, setFilteredScans] = useState<HistoryItem[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedScan, setSelectedScan] = useState<any>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)

    useEffect(() => {
        const loadScans = async () => {
            const userId = localStorage.getItem("uzhavan_current_user")
            if (userId) {
                const data = await getPlantScans(userId)
                const items = data.map(s => ({
                    ...s,
                    createdAt: new Date(s.createdAt)
                }))
                setScans(items)
                setFilteredScans(items)
            }
            setIsLoading(false)
        }
        loadScans()
    }, [])

    useEffect(() => {
        const filtered = scans.filter(s =>
            s.diseaseName.toLowerCase().includes(searchTerm.toLowerCase())
        )
        setFilteredScans(filtered)
    }, [searchTerm, scans])

    const handleViewDetail = (id: string) => {
        const scan = scans.find(s => s.id === id)
        if (scan) {
            setSelectedScan(scan)
            setIsModalOpen(true)
        }
    }

    return (
        <div className="min-h-screen bg-black text-white p-6 pb-24">
            <div className="container mx-auto max-w-4xl">
                <header className="mb-12">
                    <div className="flex items-center gap-4 mb-8">
                        <Link href="/scan">
                            <Button variant="ghost" size="icon" className="rounded-full bg-white/5 hover:bg-white/10">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold uppercase tracking-tight">Scan History</h1>
                            <p className="text-white/40 text-xs font-medium uppercase tracking-widest">Your Plant Health Timeline</p>
                        </div>
                    </div>

                    <div className="relative group max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 group-focus-within:text-primary transition-colors" />
                        <Input
                            placeholder="Filter by disease name..."
                            className="w-full pl-10 h-12 bg-white/5 border-white/5 focus:border-primary/30 focus:ring-primary/10 rounded-xl text-sm text-white placeholder:text-white/20"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </header>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
                        <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Loading history...</p>
                    </div>
                ) : (
                    <HistoryTimeline items={filteredScans} onViewDetail={handleViewDetail} />
                )}

                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogContent className="max-w-3xl bg-black border-white/10 p-0 overflow-hidden outline-none">
                        {selectedScan && (
                            <div className="max-h-[90vh] overflow-y-auto p-6 space-y-6 custom-scrollbar">
                                <ScanResultCard result={{
                                    disease_name: selectedScan.diseaseName,
                                    confidence: selectedScan.confidence,
                                    severity: selectedScan.severity,
                                    description: selectedScan.description
                                }} />

                                {selectedScan.diseaseName !== "Healthy Leaf" && (
                                    <TreatmentPanel
                                        organic={selectedScan.organicTreatment}
                                        chemical={selectedScan.chemicalTreatment}
                                        dosage={selectedScan.dosageGuide}
                                        interval={selectedScan.sprayInterval}
                                        safety={selectedScan.safetyNotes}
                                    />
                                )}
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    )
}
