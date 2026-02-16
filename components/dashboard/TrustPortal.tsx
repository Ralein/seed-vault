"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, AlertTriangle, CheckCircle2, Info, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface TrustPortalProps {
    orders: any[]
}

export function TrustPortal({ orders }: TrustPortalProps) {
    // Mock data for transparency demonstration
    const trustItems = [
        {
            id: "1",
            variety: "Traditional Ponni Rice",
            farmer: "Ralein Nova",
            sprayDate: "2026-02-01",
            safetyInterval: 14,
            pesticideUsed: "Neem Oil (Organic)",
            status: "Verified Safe"
        },
        {
            id: "2",
            variety: "Black Kavuni",
            farmer: "Selvam Agri",
            sprayDate: "2026-02-14",
            safetyInterval: 7,
            pesticideUsed: "Copper Fungicide",
            status: "Waiting Period"
        }
    ]

    return (
        <div className="space-y-8">
            <div className="flex items-center space-x-3 text-white border-b border-white/5 pb-4">
                <div className="bg-blue-500/10 p-2 rounded-xl border border-blue-500/20">
                    <ShieldCheck className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                    <h3 className="text-lg font-black italic uppercase tracking-tight">Transparency & Trust Portal</h3>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em]">Verified Treatment Verification</p>
                </div>
            </div>

            <div className="grid gap-6">
                {trustItems.map(item => {
                    const isSafe = item.status === "Verified Safe"

                    return (
                        <Card key={item.id} className="glass-card shadow-sm rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all border-white/5">
                            <CardContent className="p-0">
                                <div className="flex flex-col md:flex-row">
                                    <div className={`w-full md:w-1.5 bg-${isSafe ? 'emerald' : 'amber'}-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]`} />
                                    <div className="flex-1 p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                                        <div>
                                            <h4 className="text-xl font-black italic uppercase tracking-tight text-white">{item.variety}</h4>
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mt-2 italic">Curated by {item.farmer}</p>

                                            <div className="flex items-center space-x-8 mt-6">
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] font-black text-gray-600 uppercase tracking-[0.2em] mb-1">Pesticide</span>
                                                    <span className="text-xs font-black text-white uppercase tracking-widest">{item.pesticideUsed}</span>
                                                </div>
                                                <div className="h-6 w-[1px] bg-white/5" />
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] font-black text-gray-600 uppercase tracking-[0.2em] mb-1">Last Spray</span>
                                                    <span className="text-xs font-black text-white uppercase tracking-widest">{item.sprayDate}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-6">
                                            <div className="text-right">
                                                <Badge className={`rounded-full border-none px-4 py-1 space-x-2 shadow-xl ${isSafe ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                                                    }`}>
                                                    {isSafe ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                                                    <span className="text-[10px] font-black uppercase tracking-widest">{item.status}</span>
                                                </Badge>
                                                <p className="text-[9px] text-gray-500 font-black mt-2 uppercase tracking-widest">
                                                    {isSafe ? "Safe for immediate consumption" : "Safe harvest in 5 days"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}
