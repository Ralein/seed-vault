"use client"

import { useState, useEffect } from "react"
import { getCropLogs, addCropLog } from "@/lib/storage"
import { type CropLog } from "@/lib/types"
import { Plus, Calendar, Droplets, Sprout, ClipboardList } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"

export function FieldLog({ userId }: { userId: string }) {
    const [logs, setLogs] = useState<CropLog[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isAdding, setIsAdding] = useState(false)

    // Form state
    const [variety, setVariety] = useState("")
    const [plantingDate, setPlantingDate] = useState(new Date().toISOString().split('T')[0])

    useEffect(() => {
        const loadLogs = async () => {
            try {
                const data = await getCropLogs(userId)
                setLogs(data)
            } catch (error) {
                toast.error("Failed to load field logs")
            } finally {
                setIsLoading(false)
            }
        }
        loadLogs()
    }, [userId])

    const handleCreateLog = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!variety) return

        try {
            const newLog = await addCropLog({
                userId,
                variety,
                plantingDate,
                fertilizerLog: "",
                sprayLog: "",
                yieldNotes: ""
            })
            setLogs([newLog, ...logs])
            setVariety("")
            setIsAdding(false)
            toast.success("New crop record added")
        } catch (error) {
            toast.error("Failed to add crop record")
        }
    }

    if (isLoading) return (
        <div className="space-y-4">
            <Skeleton className="h-12 w-full bg-gray-100" />
            <Skeleton className="h-64 w-full bg-gray-100" />
        </div>
    )

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3 text-white">
                    <div className="bg-white/5 p-2 rounded-xl">
                        <ClipboardList className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black italic uppercase tracking-tight">Field Logbook</h3>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em]">Production & Treatment History</p>
                    </div>
                </div>
                <Button
                    variant={isAdding ? "ghost" : "default"}
                    onClick={() => setIsAdding(!isAdding)}
                    className="rounded-xl h-10 px-6 font-black text-[10px] uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20"
                >
                    {isAdding ? "Cancel" : <><Plus className="h-4 w-4 mr-2" /> Add Record</>}
                </Button>
            </div>

            {isAdding && (
                <Card className="glass-card shadow-sm rounded-2xl border-white/5 mb-8">
                    <CardContent className="pt-6">
                        <form onSubmit={handleCreateLog} className="flex flex-col md:flex-row gap-6 items-end">
                            <div className="flex-1 space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] pl-1">Crop Variety</label>
                                <Input
                                    placeholder="e.g. Ponni Rice, IR20"
                                    value={variety}
                                    onChange={e => setVariety(e.target.value)}
                                    className="rounded-xl border-white/10 bg-white/5 h-12 text-white placeholder:text-gray-600 focus:ring-emerald-500"
                                />
                            </div>
                            <div className="w-full md:w-48 space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] pl-1">Planting Date</label>
                                <Input
                                    type="date"
                                    value={plantingDate}
                                    onChange={e => setPlantingDate(e.target.value)}
                                    className="rounded-xl border-white/10 bg-white/5 h-12 text-white focus:ring-emerald-500 [color-scheme:dark]"
                                />
                            </div>
                            <Button type="submit" className="h-12 rounded-xl px-10 font-black text-[10px] uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20">
                                Start Log
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {logs.length === 0 && !isAdding ? (
                <div className="py-24 text-center border-2 border-dashed border-gray-100 rounded-[2rem]">
                    <ClipboardList className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">No field records found</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {logs.map(log => (
                        <Card key={log.id} className="glass-card shadow-sm rounded-2xl border-white/5 hover:border-emerald-500/50 transition-all group">
                            <CardContent className="p-6">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="flex items-center space-x-6">
                                        <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 group-hover:scale-110 transition-transform">
                                            <Sprout className="h-8 w-8 text-emerald-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black italic uppercase tracking-tight text-white">{log.variety}</h4>
                                            <div className="flex items-center text-[10px] text-gray-500 font-black space-x-6 mt-2 uppercase tracking-[0.2em]">
                                                <span className="flex items-center text-emerald-500/80"><Calendar className="h-3 w-3 mr-2" /> {new Date(log.plantingDate).toLocaleDateString()}</span>
                                                <span className="bg-white/5 px-3 py-1 rounded-full text-white/50 border border-white/5">Active Production</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 w-full md:w-auto">
                                        <Button variant="outline" size="sm" className="flex-1 md:flex-none h-11 rounded-xl font-black text-[10px] tracking-widest uppercase border-white/10 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10">
                                            <Droplets className="h-4 w-4 mr-2 text-blue-400" />
                                            Add Spray Log
                                        </Button>
                                        <Button variant="outline" size="sm" className="flex-1 md:flex-none h-11 rounded-xl font-black text-[10px] tracking-widest uppercase border-white/10 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10">
                                            View Details
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
