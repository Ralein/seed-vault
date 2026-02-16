"use client"

import { useState, useEffect } from "react"
import { PlantUploadCard } from "@/components/ai/PlantUploadCard"
import { ScanResultCard } from "@/components/ai/ScanResultCard"
import { TreatmentPanel } from "@/components/ai/TreatmentPanel"
import { RiskWidget } from "@/components/ai/RiskWidget"
import { motion, AnimatePresence } from "framer-motion"
import { addPlantScan } from "@/lib/storage"
import { toast } from "sonner"
import { ShieldCheck, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function ScanPage() {
    const [isScanning, setIsScanning] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [userId, setUserId] = useState<string | null>(null)

    useEffect(() => {
        const storedUserId = localStorage.getItem("uzhavan_current_user")
        setUserId(storedUserId)
    }, [])

    const handleUpload = async (file: File) => {
        if (!userId) {
            toast.error("Please sign in to save your scan history.")
            // Proceeding with scan even if not signed in, but won't persist
        }

        setIsScanning(true)
        const formData = new FormData()
        formData.append("image", file)

        try {
            const response = await fetch("http://localhost:8000/scan", {
                method: "POST",
                body: formData,
            })

            if (!response.ok) throw new Error("AI Service unavailable")

            const data = await response.json()
            setResult(data)

            if (userId) {
                await addPlantScan({
                    userId,
                    imageUrl: undefined, // In a real app, upload image to S3 and store URL
                    diseaseName: data.disease_name,
                    confidence: data.confidence,
                    severity: data.severity,
                    description: data.description,
                    organicTreatment: data.organic_treatment,
                    chemicalTreatment: data.chemical_treatment,
                    dosageGuide: data.dosage_guide,
                    sprayInterval: data.spray_interval,
                    safetyNotes: data.safety_notes,
                })
                toast.success("Diagnosis complete and saved to history.")
            } else {
                toast.success("Diagnosis complete.")
            }
        } catch (error) {
            console.error("Scan error:", error)
            toast.error("Failed to connect to AI service. Ensure backend is running.")
        } finally {
            setIsScanning(false)
        }
    }

    return (
        <div className="min-h-screen bg-black text-white p-6 pb-24">
            <div className="container mx-auto max-w-5xl">
                <header className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="ghost" size="icon" className="rounded-full bg-white/5 hover:bg-white/10">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold uppercase tracking-tight">AI Health Assistant</h1>
                            <p className="text-white/40 text-xs font-medium uppercase tracking-widest">Precision Agriculture Tools</p>
                        </div>
                    </div>
                    <Link href="/history">
                        <Button variant="outline" className="rounded-full border-white/10 bg-white/5 text-[10px] font-bold uppercase tracking-widest hover:bg-white/10">
                            Scan History
                        </Button>
                    </Link>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                        <PlantUploadCard onUpload={handleUpload} isUploading={isScanning} />
                        <RiskWidget />
                    </div>

                    <div className="lg:col-span-2 space-y-8">
                        <AnimatePresence mode="wait">
                            {result ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-8"
                                >
                                    <ScanResultCard result={result} />
                                    {result.disease_name !== "Healthy Leaf" && (
                                        <TreatmentPanel
                                            organic={result.organic_treatment}
                                            chemical={result.chemical_treatment}
                                            dosage={result.dosage_guide}
                                            interval={result.spray_interval}
                                            safety={result.safety_notes}
                                        />
                                    )}
                                </motion.div>
                            ) : !isScanning ? (
                                <div className="h-full flex flex-col items-center justify-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/5">
                                    <ShieldCheck className="h-12 w-12 text-white/10 mb-4" />
                                    <p className="text-white/40 text-sm font-medium">Upload an image to see AI diagnosis results</p>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center py-20 bg-white/5 rounded-2xl border border-white/5">
                                    <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                                    <p className="text-primary font-bold text-[10px] uppercase tracking-widest">AI is analyzing leaf patterns...</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    )
}
