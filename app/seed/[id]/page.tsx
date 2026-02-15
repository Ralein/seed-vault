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

export default function SeedDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params)
    const [seed, setSeed] = useState<Seed | null>(null)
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
        alert(`${quantity} kg of ${seed.name.en} added to your vault!`)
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
            alert("Inquiry sent successfully to the heritage farmer!")
        } catch (error) {
            console.error("Error sending inquiry:", error)
        }
    }

    if (!seed) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    )

    const language = "en" // Defaulting to English for detail page initially

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="sticky top-0 z-50 glass">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <Button variant="ghost" className="rounded-full" onClick={() => router.back()}>
                        <ArrowLeft className="h-5 w-5 mr-2" /> Back
                    </Button>
                    <div className="flex items-center space-x-2">
                        <Leaf className="h-6 w-6 text-primary" />
                        <span className="font-black text-xl tracking-tighter text-primary">UZHAVAN</span>
                    </div>
                    <div className="w-20" /> {/* Spacer */}
                </div>
            </header>

            <main className="container mx-auto px-4 py-12">
                <div className="grid lg:grid-cols-2 gap-16">
                    {/* Left: Image Section */}
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="space-y-6"
                    >
                        <div className="aspect-square rounded-[3rem] overflow-hidden glass-card relative group">
                            {seed.image ? (
                                <img src={seed.image} alt={seed.name.en} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-premium-gradient">
                                    <Sprout className="h-32 w-32 text-primary/10" />
                                </div>
                            )}
                            <div className="absolute top-8 left-8 flex flex-col gap-3">
                                <Badge className="bg-emerald-500/90 text-white backdrop-blur-md border-none px-4 py-2 text-xs font-black uppercase tracking-widest shadow-xl">
                                    100% ORGANIC
                                </Badge>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="aspect-square rounded-2xl glass-card overflow-hidden cursor-pointer hover:border-primary/50 transition-colors">
                                    <div className="w-full h-full bg-muted/50 flex items-center justify-center">
                                        <Leaf className="h-8 w-8 text-primary/20" />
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
                        <div className="mb-8">
                            <div className="flex items-center space-x-2 mb-4">
                                <Badge variant="outline" className="rounded-full px-4 py-1 font-bold text-primary border-primary/20">
                                    {seed.category.en.toUpperCase()}
                                </Badge>
                                <div className="flex items-center bg-accent/10 px-3 py-1 rounded-full">
                                    <Star className="h-4 w-4 text-accent fill-accent mr-1" />
                                    <span className="text-sm font-black text-accent">{seed.rating}</span>
                                </div>
                            </div>
                            <h1 className="text-5xl md:text-6xl font-black text-foreground mb-4 tracking-tighter">
                                {seed.name.en}
                            </h1>
                            <p className="text-xl text-muted-foreground leading-relaxed">
                                Experience the authentic heritage of Tamil Nadu with these traditionally cultivated {seed.name.en}.
                                Preserved through generations for their superior genetic quality and nutritional value.
                            </p>
                        </div>

                        <div className="glass-card rounded-3xl p-8 mb-8 border-none">
                            <div className="flex justify-between items-center mb-8 pb-8 border-b border-white/10">
                                <div>
                                    <p className="text-xs font-black text-muted-foreground uppercase mb-2 tracking-widest">Premium Price</p>
                                    <div className="flex items-baseline">
                                        <span className="text-5xl font-black text-primary italic tracking-tighter">₹{seed.price}</span>
                                        <span className="text-lg font-bold text-muted-foreground ml-2">/ per kg</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-muted-foreground uppercase mb-2 tracking-widest">Stock Level</p>
                                    <span className="text-2xl font-black text-foreground">{seed.quantity} Units Available</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="flex items-center space-x-3 bg-background/50 p-4 rounded-2xl">
                                    <div className="bg-primary/20 p-2 rounded-lg">
                                        <MapPin className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-muted-foreground uppercase">Provenance</p>
                                        <p className="text-sm font-bold">{seed.location.en}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3 bg-background/50 p-4 rounded-2xl">
                                    <div className="bg-primary/20 p-2 rounded-lg">
                                        <Calendar className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-muted-foreground uppercase">Season</p>
                                        <p className="text-sm font-bold">Kharif / Rabi</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center space-x-4">
                                <div className="flex items-center bg-muted rounded-2xl p-1">
                                    <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 text-xl font-bold" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</Button>
                                    <span className="w-12 text-center font-black text-xl">{quantity}</span>
                                    <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 text-xl font-bold" onClick={() => setQuantity(quantity + 1)}>+</Button>
                                </div>
                                <Button size="lg" className="flex-1 h-16 rounded-2xl font-black tracking-widest text-lg shadow-xl shadow-primary/20" onClick={handleAddToCart}>
                                    <ShoppingCart className="h-6 w-6 mr-3" /> ADD TO VAULT
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className={`h-16 w-16 rounded-2xl border-2 transition-all ${isInWishlist ? "bg-primary/10 border-primary" : "border-primary/10"}`}
                                    onClick={handleWishlistToggle}
                                >
                                    <Heart className={`h-8 w-8 ${isInWishlist ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center space-x-2 text-emerald-600 font-bold italic">
                                <ShieldCheck className="h-5 w-5" />
                                <span>Verified Traditional Pedigree</span>
                            </div>
                            <div className="flex items-center space-x-2 text-primary font-bold italic">
                                <CheckCircle2 className="h-5 w-5" />
                                <span>Direct Trade with {seed.farmer.en}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleInquiry}
                            className="flex items-center justify-center space-x-3 mt-12 bg-accent p-6 rounded-3xl hover:bg-accent/90 transition-all group overflow-hidden relative"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                            <MessageCircle className="h-6 w-6 text-accent-foreground" />
                            <span className="font-black text-accent-foreground tracking-widest uppercase">Consult with Heritage Farmer</span>
                        </button>
                    </motion.div>
                </div>

                {/* Technical Details Sidebar/Bottom */}
                <div className="mt-24 grid md:grid-cols-3 gap-8">
                    <div className="glass-card p-8 rounded-[2rem] border-none">
                        <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mb-6">
                            <Globe className="h-6 w-6 text-primary" />
                        </div>
                        <h4 className="text-xl font-black mb-4 uppercase tracking-tighter italic">Genetic Heritage</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            This variety exhibits high resilience to local droughts and pests, maintaining its unique aromatic profile for centuries.
                        </p>
                    </div>
                    <div className="glass-card p-8 rounded-[2rem] border-none">
                        <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mb-6">
                            <ShieldCheck className="h-6 w-6 text-primary" />
                        </div>
                        <h4 className="text-xl font-black mb-4 uppercase tracking-tighter italic">Organic Integrity</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Cultivated using Panchagavya and Jeevamrutham methods. Zero chemical footprint in soil or seed.
                        </p>
                    </div>
                    <div className="glass-card p-8 rounded-[2rem] border-none">
                        <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mb-6">
                            <Weight className="h-6 w-6 text-primary" />
                        </div>
                        <h4 className="text-xl font-black mb-4 uppercase tracking-tighter italic">Nutritional Index</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Rich in antioxidants and trace minerals often missing in hybrid commercial varieties.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    )
}
