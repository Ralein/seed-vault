"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CloudRain, Wind, Bug, Thermometer } from "lucide-react"

export function RiskWidget() {
    const risks = [
        { label: "Humidity Risk", value: "High", color: "text-red-400", bg: "bg-red-500/10", icon: <CloudRain className="h-4 w-4" /> },
        { label: "Fungus Risk", value: "Medium", color: "text-yellow-400", bg: "bg-yellow-500/10", icon: <Wind className="h-4 w-4" /> },
        { label: "Pest Outbreak", value: "Low", color: "text-green-400", bg: "bg-green-500/10", icon: <Bug className="h-4 w-4" /> },
    ]

    return (
        <Card className="border-white/5 bg-white/5 rounded-2xl overflow-hidden">
            <CardHeader className="pb-3">
                <CardTitle className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                    <Thermometer className="h-3 w-3" />
                    Agriculture Risk Dashboard
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3">
                {risks.map((risk, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5">
                        <div className="flex items-center gap-3">
                            <div className={`${risk.bg} ${risk.color} p-2 rounded-lg`}>
                                {risk.icon}
                            </div>
                            <span className="text-sm text-white/80 font-medium">{risk.label}</span>
                        </div>
                        <Badge variant="outline" className={`${risk.bg} ${risk.color} border-none rounded-full px-3 py-0.5 text-[9px] font-bold uppercase tracking-widest`}>
                            {risk.value}
                        </Badge>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
