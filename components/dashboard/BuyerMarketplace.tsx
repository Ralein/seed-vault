"use client"

import { useState } from "react"
import { Seed } from "@/lib/types"
import { Search, Filter, Eye, MessageCircle, Star, MapPin, Sprout } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"

interface BuyerMarketplaceProps {
    seeds: Seed[]
    language: "en" | "ta"
}

export function BuyerMarketplace({ seeds, language }: BuyerMarketplaceProps) {
    const [searchTerm, setSearchTerm] = useState("")
    const [category, setCategory] = useState("all")

    const filteredSeeds = seeds.filter(s => {
        const matchesSearch = s.name[language].toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = category === "all" || s.category[language] === category
        return matchesSearch && matchesCategory
    })

    return (
        <div className="space-y-8">
            {/* Search Bar */}
            <Card className="glass-card shadow-sm rounded-2xl p-6 border-white/5">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
                        <Input
                            placeholder="Search Genetic Heritage..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="pl-11 h-12 rounded-xl border-white/10 bg-white/5 text-white placeholder:text-gray-600 focus:ring-emerald-500"
                        />
                    </div>
                    <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger className="w-full md:w-56 h-12 rounded-xl border-white/10 bg-white/5 font-black text-[10px] uppercase tracking-widest px-6 text-gray-400">
                            <Filter className="h-4 w-4 mr-2 text-emerald-500" />
                            <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent className="glass-card border-white/10 text-white">
                            <SelectItem value="all" className="text-[10px] font-black uppercase tracking-widest hover:bg-white/5">All Varieties</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </Card>

            {/* Grid */}
            <AnimatePresence mode="popLayout">
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredSeeds.map(seed => (
                        <motion.div
                            key={seed.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <Card className="glass-card shadow-sm rounded-[2rem] overflow-hidden group hover:border-emerald-500/50 transition-all">
                                <div className="aspect-[4/3] relative bg-white/5 overflow-hidden">
                                    {seed.image ? (
                                        <img src={seed.image} alt={seed.name[language]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Sprout className="h-12 w-12 text-white/5" />
                                        </div>
                                    )}
                                    <Badge className="absolute top-6 left-6 bg-emerald-500 text-black border-none px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl">
                                        {seed.variety[language]}
                                    </Badge>
                                </div>

                                <CardHeader className="pb-3 flex-row justify-between items-start space-y-0 px-8 pt-8">
                                    <div>
                                        <h4 className="text-xl font-black italic uppercase tracking-tight text-white group-hover:text-emerald-400 transition-colors">{seed.name[language]}</h4>
                                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mt-2 flex items-center">
                                            <MapPin className="h-3 w-3 mr-2 text-emerald-500" /> {seed.district}
                                        </p>
                                    </div>
                                    <div className="flex items-center space-x-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                                        <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                                        <span className="text-[10px] font-black text-white">{seed.rating}</span>
                                    </div>
                                </CardHeader>

                                <CardContent className="px-8 pb-8">
                                    <div className="flex justify-between items-center py-6 border-t border-white/5 mb-8">
                                        <div>
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">Investment</p>
                                            <p className="text-3xl font-black text-white italic tracking-tighter">₹{seed.price}<span className="text-xs text-emerald-500/50 not-italic font-black ml-1">/KG</span></p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">Stock</p>
                                            <p className="text-sm font-black text-emerald-400 italic uppercase">{seed.quantity}</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <Button className="flex-1 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20" asChild>
                                            <Link href={`/seed/${seed.id}`}>Examine Seed</Link>
                                        </Button>
                                        <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-white/10 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                                            <MessageCircle className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatePresence>
        </div>
    )
}
