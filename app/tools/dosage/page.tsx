"use client"

import { DosageCalculator } from "@/components/ai/DosageCalculator"
import { ShieldCheck, ArrowLeft, Info } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function DosagePage() {
    return (
        <div className="min-h-screen bg-black text-white p-6 pb-24">
            <div className="container mx-auto max-w-2xl">
                <header className="mb-12">
                    <div className="flex items-center gap-4 mb-8">
                        <Link href="/">
                            <Button variant="ghost" size="icon" className="rounded-full bg-white/5 hover:bg-white/10">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold uppercase tracking-tight">Smart Dosage</h1>
                            <p className="text-white/40 text-xs font-medium uppercase tracking-widest">Precision Input Calculator</p>
                        </div>
                    </div>
                </header>

                <div className="space-y-8">
                    <DosageCalculator />

                    <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 space-y-4">
                        <div className="flex items-center gap-3 text-primary">
                            <Info className="h-5 w-5" />
                            <h3 className="font-bold uppercase tracking-tight">Usage Guidelines</h3>
                        </div>
                        <ul className="space-y-3">
                            {[
                                "Calibration: Calibrate your sprayer before application for uniform distribution.",
                                "Weather Conditions: Avoid application during high winds or immediate rain forecast.",
                                "Safety First: Always wear protective gear (PPE) as specified on the pesticide label.",
                                "Source Quality: Use clean water to avoid clogging of sprayer nozzles."
                            ].map((text, i) => (
                                <li key={i} className="flex gap-3 text-xs text-white/60 font-medium leading-relaxed">
                                    <span className="text-primary">•</span>
                                    {text}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}
