"use client"

import { useState, useEffect, Suspense, lazy } from "react"
import dynamic from "next/dynamic"
import { PlantUploadCard } from "@/components/ai/PlantUploadCard"
import { motion, AnimatePresence } from "framer-motion"
import { addPlantScan, getUserById } from "@/lib/storage"
import * as storage from "@/lib/storage"
import { toast } from "sonner"
import { ShieldCheck, ArrowLeft, Loader2, Info } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

const ScanResultCard = dynamic(() => import("@/components/ai/ScanResultCard").then(mod => mod.ScanResultCard), {
    loading: () => <ScanResultSkeleton />,
    ssr: false
})

const TreatmentPanel = dynamic(() => import("@/components/ai/TreatmentPanel").then(mod => mod.TreatmentPanel), {
    loading: () => <TreatmentSkeleton />,
    ssr: false
})

const RiskWidget = dynamic(() => import("@/components/ai/RiskWidget").then(mod => mod.RiskWidget), {
    ssr: false
})

function ScanResultSkeleton() {
    return (
        <div className="space-y-6 p-6 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex justify-between items-center">
                <Skeleton className="h-6 w-32 bg-white/10" />
                <Skeleton className="h-4 w-16 bg-white/10" />
            </div>
            <Skeleton className="h-8 w-48 bg-white/10" />
            <Skeleton className="h-20 w-full bg-white/10" />
            <div className="space-y-2">
                <Skeleton className="h-2 w-full bg-white/10" />
                <Skeleton className="h-2 w-3/4 bg-white/10" />
            </div>
        </div>
    )
}

function TreatmentSkeleton() {
    return (
        <div className="space-y-6 p-6 bg-white/5 rounded-2xl border border-white/5">
            <Skeleton className="h-6 w-40 bg-white/10" />
            <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-10 w-full bg-white/10" />
                <Skeleton className="h-10 w-full bg-white/10" />
            </div>
            <div className="space-y-3">
                {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-12 w-full bg-white/10" />
                ))}
            </div>
        </div>
    )
}

export default function ScanPage() {
    const [isScanning, setIsScanning] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [userId, setUserId] = useState<string | null>(null)

    useEffect(() => {
        const storedUserId = localStorage.getItem("uzhavan_current_user")
        setUserId(storedUserId)
    }, [])

    const fetchWithTimeout = async (url: string, options: any, timeout = 10000) => {
        const controller = new AbortController()
        const id = setTimeout(() => controller.abort(), timeout)
        try {
            const response = await fetch(url, { ...options, signal: controller.signal })
            clearTimeout(id)
            return response
        } catch (error) {
            clearTimeout(id)
            throw error
        }
    }

    const handleUpload = async (file: File) => {
        let role = "farmer";
        if (userId) {
            const user = await storage.getUserById(userId);
            role = user?.userType || "farmer";
        }

        setIsScanning(true)
        const formData = new FormData()
        formData.append("image", file)
        formData.append("role", role)

        try {
            const response = await fetchWithTimeout("http://localhost:8000/scan", {
                method: "POST",
                body: formData,
            })

            if (!response.ok) {
                throw new Error(response.status === 404 ? "AI Endpoint not found" : "AI Service unavailable")
            }

            const data = await response.json()

            // Calculate harvest ready date for immediate UI state
            const harvestReadyAt = data.harvest_ready_days > 0
                ? new Date(Date.now() + data.harvest_ready_days * 24 * 60 * 60 * 1000).toISOString()
                : undefined;

            setResult({ ...data, harvestReadyAt })

            if (userId) {
                await addPlantScan({
                    userId,
                    imageUrl: undefined,
                    diseaseName: data.disease_name,
                    confidence: data.confidence,
                    severity: data.severity,
                    description: data.description,
                    organicTreatment: data.organic_treatment,
                    chemicalTreatment: data.chemical_treatment,
                    dosageGuide: data.dosage_guide,
                    sprayInterval: data.spray_interval,
                    safetyNotes: data.safety_notes,
                    scanType: data.scan_type,
                    lotScore: data.lot_score,
                    harvestReadyAt,
                })
                toast.success("Diagnosis complete and saved to history.")
            } else {
                toast.success("Diagnosis complete.")
            }
        } catch (error: any) {
            console.error("Scan error:", error)
            if (error.name === "AbortError") {
                toast.error("Scan timed out. Please try again with a smaller image.")
            } else {
                toast.error("Cannot connect to AI service. Ensure backend is running.")
            }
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
                                            harvestReadyAt={result.harvestReadyAt}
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
