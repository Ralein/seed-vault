"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { SeverityBadge } from "./SeverityBadge"
import { Sprout, Info, AlertTriangle, ShieldCheck } from "lucide-react"

export interface ScanResult {
    disease_name: string
    confidence: number
    severity: string
    description: string
}

interface ScanResultCardProps {
    result: ScanResult
}

export function ScanResultCard({ result }: ScanResultCardProps) {
    const isHealthy = result.disease_name === "Healthy Leaf"

    return (
        <Card className="border-white/5 bg-white/5 overflow-hidden rounded-2xl">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <CardTitle className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
                        {isHealthy ? <ShieldCheck className="h-5 w-5 text-green-500" /> : <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                        Diagnosis Result
                    </CardTitle>
                    <SeverityBadge severity={result.severity} />
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="text-2xl font-bold text-primary uppercase tracking-tight mb-2">
                        {result.disease_name}
                    </h3>
                    <p className="text-white/60 text-sm leading-relaxed font-medium">
                        {result.description}
                    </p>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40">
                        <span>AI Confidence</span>
                        <span>{Math.round(result.confidence * 100)}%</span>
                    </div>
                    <Progress value={result.confidence * 100} className="h-1.5 bg-white/5" />
                </div>

                {!isHealthy && (
                    <div className="bg-primary/5 border border-primary/10 rounded-xl p-4 flex gap-3">
                        <Info className="h-5 w-5 text-primary shrink-0" />
                        <p className="text-xs text-primary/80 font-medium">
                            We recommend switching to the Treatment Panel below for biological and chemical recovery steps.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
