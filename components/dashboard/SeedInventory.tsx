"use client"

import { Seed } from "@/lib/types"
import { Package, Edit, Trash2, Sprout, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface SeedInventoryProps {
    seeds: Seed[]
    language: "en" | "ta"
    onDelete: (id: string) => void
}

export function SeedInventory({ seeds, language, onDelete }: SeedInventoryProps) {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-black italic uppercase tracking-tight text-white">Genetic Inventory</h3>
                <Button asChild className="rounded-xl font-black h-11 px-8 text-[10px] uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20">
                    <Link href="/farmer/add-seed">
                        <Plus className="h-4 w-4 mr-2" /> Add Variety
                    </Link>
                </Button>
            </div>

            {seeds.length === 0 ? (
                <div className="py-24 text-center border-2 border-dashed border-gray-100 rounded-[2rem]">
                    <Sprout className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">No listings found</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {seeds.map((seed) => (
                        <Card key={seed.id} className="glass-card shadow-sm rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-all group">
                            <CardContent className="p-0">
                                <div className="flex flex-col md:flex-row">
                                    <div className="w-full md:w-56 aspect-video md:aspect-auto bg-white/5 flex items-center justify-center border-r border-white/10 overflow-hidden relative">
                                        {seed.image ? (
                                            <img src={seed.image} alt={seed.name[language]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                        ) : (
                                            <Package className="h-12 w-12 text-white/5" />
                                        )}
                                        <div className="absolute top-4 left-4">
                                            <Badge className={`text-[8px] font-black uppercase tracking-widest border-none rounded-full py-0.5 px-3 shadow-lg ${seed.status === 'active' ? 'bg-emerald-500 text-black' : 'bg-amber-500 text-black'
                                                }`}>
                                                {seed.status}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="flex-1 p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                                        <div>
                                            <h4 className="text-2xl font-black italic uppercase tracking-tight text-white mb-2">{seed.name[language]}</h4>
                                            <div className="flex items-center space-x-4">
                                                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">
                                                    {seed.category[language]}
                                                </p>
                                                <div className="w-1.5 h-1.5 bg-white/10 rounded-full" />
                                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
                                                    ₹{seed.price}/KG
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-3">
                                            <Button variant="outline" size="sm" className="h-11 px-6 rounded-xl border-white/10 bg-white/5 font-black text-[10px] uppercase tracking-widest text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                                                <Edit className="h-3.5 w-3.5 mr-2" /> Edit
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-11 w-11 rounded-xl text-gray-600 hover:text-red-500 hover:bg-red-500/10 transition-all p-0"
                                                onClick={() => onDelete(seed.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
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
