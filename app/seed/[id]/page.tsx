"use client"

import { useState, useEffect, use } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
    Sprout,
    MapPin,
    Star,
    MessageCircle,
    ArrowLeft,
    ShoppingCart,
    Heart,
    ShieldCheck,
    Leaf,
    Globe,
    CheckCircle2,
    Calendar,
    Weight
} from "lucide-react"
import Link from "next/link"
import * as storage from "@/lib/storage"
import type { Seed, User } from "@/lib/types"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { i18n } from "@/lib/i18n"

export default function SeedDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params)
    const [seed, setSeed] = useState<Seed | null>(null)
    const [language, setLanguage] = useState<"en" | "ta">("en")
    const [currentUser, setCurrentUser] = useState<User | null>(null)
    const [isInWishlist, setIsInWishlist] = useState(false)
    const [quantity, setQuantity] = useState(1)
    const router = useRouter()

    useEffect(() => {
        const loadData = async () => {
            try {
                const allSeeds = await storage.getSeeds()
                const loadedSeed = allSeeds.find((s: Seed) => s.id === resolvedParams.id)
                setSeed(loadedSeed || null)

                const userId = localStorage.getItem("uzhavan_current_user")
                if (userId) {
                    const user = await storage.getUserById(userId)
                    setCurrentUser(user)

                    if (user && user.userType === "buyer") {
                        const wishlist = await storage.getWishlist()
                        setIsInWishlist(wishlist.some((item: any) => item.buyerId === user.id && item.seedId === resolvedParams.id))
                    }
                }
            } catch (error) {
                console.error("Error loading seed details:", error)
            }
        }
        loadData()
    }, [resolvedParams.id])

    const handleWishlistToggle = async () => {
        if (!currentUser || currentUser.userType !== "buyer" || !seed) return

        if (isInWishlist) {
            await storage.removeFromWishlist(currentUser.id, seed.id)
            setIsInWishlist(false)
        } else {
            await storage.addToWishlist(currentUser.id, seed.id)
            setIsInWishlist(true)
        }
    }

    const handleAddToCart = async () => {
        if (!currentUser || currentUser.userType !== "buyer" || !seed) {
            alert("Please login as a buyer to add items to cart")
            router.push("/auth/login")
            return
        }

        await storage.addToCart(currentUser.id, seed.id, quantity)
        alert(language === "en" ? `${quantity} kg of ${seed.name.en} added to your vault!` : `${seed.name.ta} உங்கள் பெட்டகத்தில் சேர்க்கப்பட்டது!`)
    }

    const handleInquiry = async () => {
        if (!currentUser || currentUser.userType !== "buyer" || !seed) {
            router.push("/auth/login")
            return
        }

        try {
            await storage.addInquiry({
                buyerId: currentUser.id,
                buyerName: currentUser.name,
                buyerPhone: currentUser.phone,
                buyerEmail: currentUser.email,
                farmerId: seed.farmerId,
                seedId: seed.id,
                seedName: seed.name,
                message: {
                    en: `I am interested in ${seed.name.en}`,
                    ta: `${seed.name.ta} மீது நான் ஆர்வமாக உள்ளேன்`
                },
            })
            alert(language === "en" ? "Inquiry sent successfully to the heritage farmer!" : "பாரம்பரிய விவசாயிக்கு விசாரணை வெற்றிகரமாக அனுப்பப்பட்டது!")
        } catch (error) {
            console.error("Error sending inquiry:", error)
        }
    }

    const t = i18n[language]

    if (!seed) return (
        <div className="min-h-screen bg-black text-white font-sans antialiased flex flex-col">
            <header className="sticky top-0 z-50 glass h-20">
                <div className="container mx-auto px-6 h-full flex items-center justify-between">
                    <Button variant="ghost" className="rounded-xl text-gray-500 hover:text-white font-black text-[10px] uppercase tracking-widest" onClick={() => router.back()}>
                        <ArrowLeft className="h-4 w-4 mr-2" /> {t.back}
                    </Button>
                    <Link href="/" className="flex items-center space-x-3 group">
                        <div className="bg-emerald-500/20 p-2 rounded-xl group-hover:scale-110 transition-transform border border-emerald-500/20">
                            <Leaf className="h-5 w-5 text-emerald-400" />
                        </div>
                        <span className="text-2xl font-black tracking-tighter text-white italic uppercase underline decoration-emerald-500/50 decoration-4 underline-offset-8">SEEDVAULT</span>
                    </Link>
                    <Button variant="outline" size="sm" onClick={() => setLanguage(language === "en" ? "ta" : "en")} className="rounded-xl border-white/5 bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 text-white font-black text-[10px] uppercase tracking-widest h-10 px-6 transition-all">
                        {language === "en" ? "தமிழ்" : "English"}
                    </Button>
                </div>
            </header>
            <main className="flex-1 flex items-center justify-center p-6">
                <div className="text-center space-y-6">
                    <div className="relative inline-block">
                        <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl animate-pulse" />
                        <Sprout className="h-20 w-20 text-emerald-500 relative animate-bounce" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-2">ACCESSING VAULT...</h2>
                        <p className="text-gray-500 font-black text-[10px] uppercase tracking-[0.3em]">SECURE GENETIC ARCHIVE CONNECTING</p>
                    </div>
                </div>
            </main>
        </div>
    )
    return (
        <div className="min-h-screen bg-black text-white font-sans antialiased">
            {/* Header */}
            <header className="sticky top-0 z-50 glass h-20">
                <div className="container mx-auto px-6 h-full flex items-center justify-between">
                    <Button variant="ghost" className="rounded-xl text-gray-500 hover:text-white font-black text-[10px] uppercase tracking-widest" onClick={() => router.back()}>
                        <ArrowLeft className="h-4 w-4 mr-2" /> {t.back}
                    </Button>
                    <Link href="/" className="flex items-center space-x-3 group">
                        <div className="bg-emerald-500/20 p-2 rounded-xl group-hover:scale-110 transition-transform border border-emerald-500/20">
                            <Leaf className="h-5 w-5 text-emerald-400" />
                        </div>
                        <span className="text-2xl font-black tracking-tighter text-white italic uppercase underline decoration-emerald-500/50 decoration-4 underline-offset-8">SEEDVAULT</span>
                    </Link>
                    <div className="flex gap-4">
                        <Button variant="outline" size="sm" onClick={() => setLanguage(language === "en" ? "ta" : "en")} className="rounded-xl border-white/5 bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 text-white font-black text-[10px] uppercase tracking-widest h-10 px-6 transition-all">
                            {language === "en" ? "தமிழ்" : "English"}
                        </Button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-12">
                <div className="grid lg:grid-cols-2 gap-16">
                    {/* Left: Image Section */}
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="space-y-8"
                    >
                        <div className="aspect-square rounded-[2rem] overflow-hidden glass-card relative group border-white/5">
                            {seed.image ? (
                                <img src={seed.image} alt={seed.name.en} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-emerald-500/5">
                                    <Sprout className="h-32 w-32 text-emerald-500/10" />
                                </div>
                            )}
                            <div className="absolute top-8 left-8 flex flex-col gap-3">
                                <Badge className="bg-emerald-500 text-black border-none px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl skew-x-[-12deg]">
                                    100% ORGANIC
                                </Badge>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-6">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="aspect-square rounded-2xl glass-card overflow-hidden cursor-pointer hover:border-emerald-500/50 transition-all border-white/5 group">
                                    <div className="w-full h-full bg-white/5 flex items-center justify-center group-hover:bg-emerald-500/5 transition-colors">
                                        <Leaf className="h-8 w-8 text-white/5 group-hover:text-emerald-500/20 transition-colors" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right: Info Section */}
                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="flex flex-col"
                    >
                        <div className="mb-10">
                            <div className="flex items-center space-x-4 mb-6">
                                <Badge variant="outline" className="rounded-xl px-4 py-1.5 font-black text-[10px] text-emerald-400 border-emerald-500/20 uppercase tracking-[0.2em] bg-emerald-500/5">
                                    {seed.category.en.toUpperCase()}
                                </Badge>
                                <div className="flex items-center bg-white/5 px-4 py-1.5 rounded-xl border border-white/5">
                                    <Star className="h-3 w-3 text-amber-500 fill-amber-500 mr-2" />
                                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{seed.rating}</span>
                                </div>
                            </div>
                            <h1 className="text-6xl md:text-7xl font-black text-white mb-6 tracking-tighter uppercase italic underline decoration-emerald-500/20 decoration-8 underline-offset-[-4px]">
                                {seed.name[language]}
                            </h1>
                            <p className="text-gray-500 text-lg leading-relaxed font-medium">
                                {seed.description[language] || t.heritage_desc}
                            </p>
                        </div>

                        <div className="glass-card rounded-[2rem] p-10 mb-10 border-white/5">
                            <div className="flex justify-between items-center mb-10 pb-10 border-b border-white/5">
                                <div>
                                    <p className="text-[10px] font-black text-gray-500 uppercase mb-3 tracking-[0.2em]">{t.premium_price}</p>
                                    <div className="flex items-baseline">
                                        <span className="text-6xl font-black text-emerald-400 italic tracking-tighter">₹{seed.price}</span>
                                        <span className="text-sm font-black text-gray-500 ml-3 uppercase tracking-widest">/ PER KG</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-gray-500 uppercase mb-3 tracking-[0.2em]">{t.available_stock}</p>
                                    <span className="text-3xl font-black text-white italic tracking-tight">{seed.quantity} {t.available_units.toUpperCase()}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6 mb-10">
                                <div className="flex items-center space-x-4 bg-white/5 p-5 rounded-2xl border border-white/5">
                                    <div className="bg-emerald-500/10 p-2.5 rounded-xl">
                                        <MapPin className="h-5 w-5 text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Provenance</p>
                                        <p className="text-sm font-black text-white italic">{seed.location.en.toUpperCase()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 bg-white/5 p-5 rounded-2xl border border-white/5">
                                    <div className="bg-emerald-500/10 p-2.5 rounded-xl">
                                        <Calendar className="h-5 w-5 text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Season</p>
                                        <p className="text-sm font-black text-white italic">KHARIF / RABI</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center space-x-6">
                                <div className="flex items-center bg-white/5 rounded-2xl p-1.5 border border-white/5">
                                    <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 text-xl font-black text-gray-500 hover:text-white" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</Button>
                                    <span className="w-14 text-center font-black text-2xl italic">{quantity}</span>
                                    <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 text-xl font-black text-gray-500 hover:text-white" onClick={() => setQuantity(quantity + 1)}>+</Button>
                                </div>
                                <Button size="lg" className="flex-1 h-16 rounded-[2rem] font-black tracking-[0.2em] text-xs bg-emerald-600 text-black hover:bg-emerald-500 shadow-2xl shadow-emerald-500/20 uppercase italic" onClick={handleAddToCart}>
                                    <ShoppingCart className="h-4 w-4 mr-3" /> {t.add_to_vault}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className={`h-16 w-16 rounded-[2rem] border-white/5 transition-all ${isInWishlist ? "bg-emerald-500/10 border-emerald-500/50" : "bg-white/5"}`}
                                    onClick={handleWishlistToggle}
                                >
                                    <Heart className={`h-6 w-6 ${isInWishlist ? "fill-emerald-400 text-emerald-400" : "text-gray-500"}`} />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-5 ml-2">
                            <div className="flex items-center space-x-3 text-emerald-400 font-black text-[10px] uppercase tracking-[0.2em] italic">
                                <ShieldCheck className="h-4 w-4" />
                                <span>{t.verified_pedigree}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-emerald-400/50 font-black text-[10px] uppercase tracking-[0.2em] italic">
                                <CheckCircle2 className="h-4 w-4" />
                                <span>{t.direct_trade} {seed.farmer[language].toUpperCase()}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleInquiry}
                            className="flex items-center justify-center space-x-4 mt-12 bg-white/5 p-8 rounded-[2rem] hover:bg-emerald-500/10 transition-all group overflow-hidden relative border border-white/5"
                        >
                            <div className="absolute inset-0 bg-emerald-500/5 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                            <MessageCircle className="h-5 w-5 text-emerald-400" />
                            <span className="font-black text-white tracking-[0.3em] uppercase text-xs italic">{t.consult_farmer}</span>
                        </button>
                    </motion.div>
                </div>

                {/* Technical Details Grid */}
                <div className="mt-24 grid md:grid-cols-3 gap-8">
                    <div className="glass-card p-10 rounded-[2.5rem] border-white/5 group hover:border-emerald-500/50 transition-all">
                        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                            <Globe className="h-6 w-6 text-emerald-400" />
                        </div>
                        <h4 className="text-2xl font-black mb-4 uppercase tracking-tighter italic text-white line-clamp-1">{t.genetic_heritage}</h4>
                        <p className="text-gray-500 text-sm leading-relaxed font-medium">
                            {t.genetic_desc}
                        </p>
                    </div>
                    <div className="glass-card p-10 rounded-[2.5rem] border-white/5 group hover:border-emerald-500/50 transition-all">
                        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="h-6 w-6 text-emerald-400" />
                        </div>
                        <h4 className="text-2xl font-black mb-4 uppercase tracking-tighter italic text-white line-clamp-1">{t.organic_integrity}</h4>
                        <p className="text-gray-500 text-sm leading-relaxed font-medium">
                            {t.organic_desc}
                        </p>
                    </div>
                    <div className="glass-card p-10 rounded-[2.5rem] border-white/5 group hover:border-emerald-500/50 transition-all">
                        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                            <Weight className="h-6 w-6 text-emerald-400" />
                        </div>
                        <h4 className="text-2xl font-black mb-4 uppercase tracking-tighter italic text-white line-clamp-1">{t.nutritional_index}</h4>
                        <p className="text-gray-500 text-sm leading-relaxed font-medium">
                            {t.nutritional_desc}
                        </p>
                    </div>
                </div>
            </main >
        </div >
    )
}
