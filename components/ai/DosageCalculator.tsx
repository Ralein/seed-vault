"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calculator, Droplet, MoveHorizontal } from "lucide-react"

export function DosageCalculator() {
    const [fieldSize, setFieldSize] = useState<string>("")
    const [tankCapacity, setTankCapacity] = useState<string>("")
    const [waterNeeded, setWaterNeeded] = useState<number>(0)
    const [pesticideRatio, setPesticideRatio] = useState<number>(0)

    useEffect(() => {
        const size = parseFloat(fieldSize) || 0
        const tank = parseFloat(tankCapacity) || 0

        // Simple mock calculation logic
        // 1 Acre ≈ 200 Liters of water
        const water = size * 200
        setWaterNeeded(water)

        // 2ml per Liter ratio
        setPesticideRatio(water * 2)
    }, [fieldSize, tankCapacity])

    return (
        <Card className="border-white/5 bg-white/5 rounded-2xl overflow-hidden">
            <CardHeader className="pb-4">
                <CardTitle className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-primary" />
                    Smart Dosage Calculator
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="field-size" className="text-[10px] font-bold uppercase tracking-widest text-white/40">Field Size (Acres)</Label>
                        <Input
                            id="field-size"
                            type="number"
                            placeholder="e.g. 2.5"
                            value={fieldSize}
                            onChange={(e) => setFieldSize(e.target.value)}
                            className="bg-black/20 border-white/5 text-white rounded-xl h-12"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tank-capacity" className="text-[10px] font-bold uppercase tracking-widest text-white/40">Tank Capacity (Liters)</Label>
                        <Input
                            id="tank-capacity"
                            type="number"
                            placeholder="e.g. 20"
                            value={tankCapacity}
                            onChange={(e) => setTankCapacity(e.target.value)}
                            className="bg-black/20 border-white/5 text-white rounded-xl h-12"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between p-4 bg-primary/5 rounded-xl border border-primary/10">
                        <div className="flex items-center gap-3">
                            <Droplet className="h-5 w-5 text-primary" />
                            <span className="text-sm text-white/80 font-medium">Total Water Quantity</span>
                        </div>
                        <span className="text-xl font-bold text-primary">{waterNeeded} <span className="text-[10px] uppercase">Liters</span></span>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-primary/5 rounded-xl border border-primary/10">
                        <div className="flex items-center gap-3">
                            <MoveHorizontal className="h-5 w-5 text-primary" />
                            <span className="text-sm text-white/80 font-medium">Pesticide Mix Ratio</span>
                        </div>
                        <span className="text-xl font-bold text-primary">{pesticideRatio} <span className="text-[10px] uppercase">ML</span></span>
                    </div>
                </div>

                <p className="text-[10px] text-white/20 italic text-center">
                    *Calculations are estimates. Always follow pesticide packaging instructions.
                </p>
            </CardContent>
        </Card>
    )
}
