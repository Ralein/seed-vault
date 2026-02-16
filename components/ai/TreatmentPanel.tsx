"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Sprout, Beaker, Clock, Thermometer, ShieldAlert } from "lucide-react"

interface TreatmentPanelProps {
    organic: string[]
    chemical: string[]
    dosage: string
    interval: string
    safety: string
    harvestReadyAt?: string
}

export function TreatmentPanel({ organic, chemical, dosage, interval, safety, harvestReadyAt }: TreatmentPanelProps) {
    const [activeTab, setActiveTab] = useState("organic")

    return (
        <Card className="border-white/5 bg-white/5 rounded-2xl overflow-hidden">
            <CardHeader className="pb-4">
                <CardTitle className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <Sprout className="h-5 w-5 text-primary" />
                    Recovery Protocol & Safety
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="organic" onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid grid-cols-2 bg-black/20 p-1 mb-6 rounded-xl border border-white/5">
                        <TabsTrigger
                            value="organic"
                            className="rounded-lg font-bold text-[10px] uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                        >
                            Organic Method
                        </TabsTrigger>
                        <TabsTrigger
                            value="chemical"
                            className="rounded-lg font-bold text-[10px] uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                        >
                            Chemical Option
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="organic" className="space-y-4 focus-visible:outline-none">
                        <div className="space-y-3">
                            {organic.map((step, i) => (
                                <div key={i} className="flex gap-3 items-start p-3 bg-white/5 rounded-xl border border-white/5">
                                    <div className="bg-primary/20 text-primary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                                        {i + 1}
                                    </div>
                                    <p className="text-sm text-white/80 font-medium">{step}</p>
                                </div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="chemical" className="space-y-4 focus-visible:outline-none">
                        <div className="space-y-3">
                            {chemical.map((step, i) => (
                                <div key={i} className="flex gap-3 items-start p-3 bg-white/5 rounded-xl border border-white/5">
                                    <div className="bg-primary/20 text-primary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                                        {i + 1}
                                    </div>
                                    <p className="text-sm text-white/80 font-medium">{step}</p>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-black/20 rounded-xl border border-white/5 space-y-2">
                        <div className="flex items-center gap-2 text-primary">
                            <Beaker className="h-4 w-4" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Dosage Guide</span>
                        </div>
                        <p className="text-sm text-white font-bold">{dosage}</p>
                    </div>

                    <div className="p-4 bg-black/20 rounded-xl border border-white/5 space-y-2">
                        <div className="flex items-center gap-2 text-primary">
                            <Clock className="h-4 w-4" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Spray Interval</span>
                        </div>
                        <p className="text-sm text-white font-bold">{interval}</p>
                    </div>
                </div>

                {harvestReadyAt && (
                    <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            <div>
                                <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Verified Safe Harvest</p>
                                <p className="text-xs text-white/80 font-medium">Safe to sell after: {new Date(harvestReadyAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <Badge className="bg-emerald-500 text-white border-none text-[8px] uppercase tracking-widest">Industrial Verified</Badge>
                    </div>
                )}

                <div className="mt-4 p-4 bg-red-500/5 border border-red-500/10 rounded-xl flex gap-3">
                    <ShieldAlert className="h-5 w-5 text-red-400 shrink-0" />
                    <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">Safety Notes</span>
                        <p className="text-xs text-white/60 font-medium leading-relaxed">{safety}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
import { CheckCircle2 } from "lucide-react"
