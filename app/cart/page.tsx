"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import * as storage from "@/lib/storage"
import type { CartItem, Seed, User } from "@/lib/types"
import { i18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, ShoppingBag, Trash2, ShieldCheck, MapPin, CreditCard } from "lucide-react"
import Link from "next/link"

export default function CartPage() {
    const [language, setLanguage] = useState<"en" | "ta">("en")
    const [cartItems, setCartItems] = useState<(CartItem & { seed: Seed })[]>([])
    const [currentUser, setCurrentUser] = useState<User | null>(null)
    const [address, setAddress] = useState("")
    const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery")
    const [mounted, setMounted] = useState(false)
    const router = useRouter()

    useEffect(() => setMounted(true), [])

    useEffect(() => {
        const loadCart = async () => {
            if (!mounted) return
            const userId = localStorage.getItem("uzhavan_current_user")
            if (!userId) {
                router.push("/auth/login")
                return
            }

            try {
                const user = await storage.getUserById(userId)
                setCurrentUser(user)

                const items = await storage.getCart(userId)
                const allSeeds = await storage.getSeeds()

                const detailedItems = items.map(item => {
                    const seed = allSeeds.find(s => s.id === item.seedId)
                    return { ...item, seed }
                }).filter(item => item.seed) as (CartItem & { seed: Seed })[]

                setCartItems(detailedItems)
            } catch (error) {
                console.error("Error loading cart:", error)
            }
        }
        loadCart()
    }, [mounted, router])

    const handleRemove = async (itemId: string) => {
        if (!currentUser) return
        await storage.removeFromCart(currentUser.id, itemId)
        setCartItems(prev => prev.filter(item => item.id !== itemId))
    }

    const handleCheckout = async () => {
        if (!currentUser || cartItems.length === 0) return
        if (!address) {
            alert(language === "en" ? "Please enter shipping address" : "ஷிப்பிங் முகவரியை உள்ளிடவும்")
            return
        }

        try {
            const totalAmount = cartItems.reduce((sum, item) => sum + (item.seed.price * item.quantity), 0)

            await storage.createOrder({
                buyerId: currentUser.id,
                buyerName: currentUser.name,
                items: cartItems.map(item => ({
                    seedId: item.seedId,
                    seedName: item.seed.name,
                    quantity: item.quantity,
                    price: item.seed.price,
                    farmerId: item.seed.farmerId,
                    image: item.seed.image
                })),
                totalAmount,
                shippingAddress: address,
                paymentMethod: paymentMethod
            })

            await storage.clearCart(currentUser.id)
            alert(i18n[language].order_placed)
            router.push("/buyer/dashboard")
        } catch (error) {
            console.error("Error creating order:", error)
            alert(i18n[language].order_error)
        }
    }

    const t = i18n[language]
    const total = cartItems.reduce((sum, item) => sum + (item.seed.price * item.quantity), 0)

    if (!mounted || !currentUser) return null

    return (
        <div className="min-h-screen bg-[#F9FAFB] font-sans antialiased">
            <header className="bg-white border-b border-gray-100 h-16 sticky top-0 z-50">
                <div className="container mx-auto px-6 h-full flex items-center justify-between">
                    <Link href="/buyer/dashboard" className="flex items-center space-x-2 text-gray-500 hover:text-emerald-600 transition-colors">
                        <ArrowLeft className="h-4 w-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">{t.back}</span>
                    </Link>
                    <h1 className="text-sm font-black uppercase tracking-[0.2em]">{t.cart}</h1>
                    <Button variant="ghost" size="sm" onClick={() => setLanguage(l => l === "en" ? "ta" : "en")} className="text-xs font-bold">
                        {language === "en" ? "தமிழ்" : "English"}
                    </Button>
                </div>
            </header>

            <main className="container mx-auto px-6 py-12">
                <div className="grid lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-6">
                        {cartItems.length === 0 ? (
                            <Card className="bg-white border-none shadow-sm rounded-[2rem] p-24 text-center">
                                <ShoppingBag className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                                <p className="text-gray-400 font-medium italic">{t.cart_empty}</p>
                                <Link href="/buyer/dashboard">
                                    <Button className="mt-8 bg-emerald-600 hover:bg-emerald-700 text-white px-8 rounded-xl font-bold text-xs uppercase tracking-widest">
                                        {t.marketplace}
                                    </Button>
                                </Link>
                            </Card>
                        ) : (
                            cartItems.map((item) => (
                                <Card key={item.id} className="bg-white border-none shadow-sm rounded-3xl overflow-hidden group">
                                    <CardContent className="p-6">
                                        <div className="flex items-center gap-6">
                                            <div className="h-24 w-24 rounded-2xl bg-gray-50 flex-shrink-0 overflow-hidden">
                                                {item.seed.image ? (
                                                    <img src={item.seed.image} alt={item.seed.name[language]} className="h-full w-full object-cover" />
                                                ) : (
                                                    <div className="h-full w-full flex items-center justify-center">
                                                        <ShoppingBag className="h-8 w-8 text-gray-200" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h3 className="font-black text-gray-900 leading-tight mb-1">{item.seed.name[language]}</h3>
                                                        <p className="text-xs text-gray-400 font-medium italic">{item.seed.variety[language]}</p>
                                                    </div>
                                                    <Button variant="ghost" size="icon" onClick={() => handleRemove(item.id)} className="text-gray-300 hover:text-red-500">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                                <div className="mt-4 flex items-center justify-between">
                                                    <p className="text-sm font-bold text-gray-900">₹{item.seed.price} <span className="text-gray-400 font-medium">× {item.quantity}kg</span></p>
                                                    <p className="font-black text-emerald-600 italic">₹{item.seed.price * item.quantity}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>

                    <div className="space-y-6">
                        <Card className="bg-white border-none shadow-sm rounded-[2rem] overflow-hidden">
                            <CardContent className="p-8">
                                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-900 mb-8 italic">{t.checkout}</h2>

                                <div className="space-y-6">
                                    <div>
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-3 block">
                                            <MapPin className="h-3 w-3 inline mr-1" /> {t.shipping_address}
                                        </Label>
                                        <Input
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="Enter full address"
                                            className="bg-gray-50 border-gray-100 rounded-xl font-medium"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-3 block">
                                            <CreditCard className="h-3 w-3 inline mr-1" /> {t.payment_method}
                                        </Label>
                                        <div className="grid grid-cols-1 gap-3">
                                            <button className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border-2 border-emerald-600 text-left">
                                                <span className="text-xs font-bold text-gray-900">Cash on Delivery</span>
                                                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-gray-100">
                                        <div className="flex justify-between items-center mb-6">
                                            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{t.total}</span>
                                            <span className="text-3xl font-black text-gray-900 italic tracking-tighter">₹{total}</span>
                                        </div>
                                        <Button
                                            onClick={handleCheckout}
                                            disabled={cartItems.length === 0}
                                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-16 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-emerald-100"
                                        >
                                            {t.place_order}
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex items-center space-x-3 text-emerald-600 font-bold italic px-4">
                            <ShieldCheck className="h-5 w-5" />
                            <span className="text-xs">Secure Transaction • Heritage Preservation</span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
