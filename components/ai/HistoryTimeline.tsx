"use client"

import { SeverityBadge } from "./SeverityBadge"
import { Calendar, ArrowRight, Activity } from "lucide-react"
import { format } from "date-fns"

export interface HistoryItem {
    id: string
    diseaseName: string
    severity: string
    createdAt: Date
    imageUrl?: string
}

interface HistoryTimelineProps {
    items: HistoryItem[]
    onViewDetail: (id: string) => void
}

export function HistoryTimeline({ items, onViewDetail }: HistoryTimelineProps) {
    if (items.length === 0) {
        return (
            <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5">
                <Activity className="h-8 w-8 text-white/10 mx-auto mb-3" />
                <p className="text-white/40 text-sm font-medium">No scan history found.</p>
            </div>
        )
    }

    return (
        <div className="relative space-y-6">
            {/* Vertical Line */}
            <div className="absolute left-4 top-2 bottom-2 w-px bg-white/5" />

            {items.map((item, i) => (
                <div key={item.id} className="relative pl-10 group">
                    {/* Dot */}
                    <div className="absolute left-[13px] top-6 w-1.5 h-1.5 rounded-full bg-primary border-4 border-black group-hover:scale-150 transition-transform" />

                    <div className="bg-white/5 border border-white/5 hover:border-primary/20 rounded-2xl p-4 flex items-center justify-between transition-all cursor-pointer" onClick={() => onViewDetail(item.id)}>
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-xl bg-black/40 overflow-hidden shrink-0 border border-white/5">
                                {item.imageUrl ? (
                                    <img src={item.imageUrl} alt={item.diseaseName} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Activity className="h-6 w-6 text-white/10" />
                                    </div>
                                )}
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold text-white uppercase tracking-tight">{item.diseaseName}</h4>
                                    <SeverityBadge severity={item.severity} />
                                </div>
                                <div className="flex items-center gap-2 text-white/30 text-[10px] uppercase font-bold tracking-widest">
                                    <Calendar className="h-3 w-3" />
                                    {format(item.createdAt, "PPP")}
                                </div>
                            </div>
                        </div>

                        <ArrowRight className="h-4 w-4 text-white/20 group-hover:text-primary transition-colors" />
                    </div>
                </div>
            ))}
        </div>
    )
}
