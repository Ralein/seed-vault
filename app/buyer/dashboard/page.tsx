"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sprout,
  Search,
  Heart,
  ShoppingCart,
  MessageCircle,
  Star,
  MapPin,
  Filter,
  Eye,
  Leaf,
  ArrowRight,
  Package,
  History,
  User as UserIcon,
} from "lucide-react"
import Link from "next/link"
import * as storage from "@/lib/storage"
import type { Seed, User, Order, Wishlist } from "@/lib/types"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"

const translations = {
  en: {
    dashboard: "Buyer Vault",
    welcome: "Welcome back",
    browse: "Browse Marketplace",
    wishlist: "My Collection",
    orders: "Order History",
    messages: "Farmer Talks",
    profile: "Identity",
    searchSeeds: "Search Heritage Seeds",
    filterBy: "Filter by category",
    allCategories: "All Heritage Groups",
    availableSeeds: "Available Heritage Seeds",
    addToWishlist: "Save to Collection",
    contactFarmer: "Consult Farmer",
    viewDetails: "Examine Seed",
    addToCart: "Secure Seed",
    organic: "Organic",
    traditional: "Traditional",
    perKg: "/ kg",
    available: "In Stock",
    farmer: "Curator",
    location: "Provenance",
    rating: "Heritage Score",
    recentlyViewed: "Recently Studied",
    savedSeeds: "Your Saved Collection",
    orderHistory: "Acquisition History",
    activeChats: "Active Consultations",
  },
  ta: {
    dashboard: "வாங்குபவர் பெட்டகம்",
    welcome: "மீண்டும் வரவேற்கிறோம்",
    browse: "சந்தையைப் பார்க்கவும்",
    wishlist: "என் சேகரிப்பு",
    orders: "ஆர்டர் வரலாறு",
    messages: "விவசாயி பேச்சுக்கள்",
    profile: "சுயவிவரம்",
    searchSeeds: "பாரம்பரிய விதைகளைத் தேடுங்கள்",
    filterBy: "வகையின் அடிப்படையில் வடிகட்டவும்",
    allCategories: "அனைத்து குழுக்களும்",
    availableSeeds: "கிடைக்கும் விதைகள்",
    addToWishlist: "சேகரிப்பில் சேமிக்கவும்",
    contactFarmer: "விவசாயியை அணுகவும்",
    viewDetails: "விதையை ஆராயுங்கள்",
    addToCart: "விதையைப் பாதுகாக்கவும்",
    organic: "இயற்கை",
    traditional: "பாரம்பரிய",
    perKg: "/ கிலோ",
    available: "இருப்பில் உள்ளது",
    farmer: "காப்பாளர்",
    location: "இருப்பிடம்",
    rating: "பாரம்பரிய மதிப்பு",
    recentlyViewed: "சமீபத்தில் பார்த்தவை",
    savedSeeds: "உங்கள் சேமிக்கப்பட்ட சேகரிப்பு",
    orderHistory: "வாங்கிய வரலாறு",
    activeChats: "செயலில் உள்ள ஆலோசனைகள்",
  },
}

const seedCategories = [
  { en: "Paddy", ta: "நெல்" },
  { en: "Millet", ta: "சிறுதானியம்" },
  { en: "Pulses", ta: "பருப்பு வகைகள்" },
  { en: "Vegetables", ta: "காய்கறிகள்" },
  { en: "Spices", ta: "மசாலா பொருட்கள்" },
]

export default function BuyerDashboard() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [activeTab, setActiveTab] = useState("browse")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [seeds, setSeeds] = useState<Seed[]>([])
  const [wishlist, setWishlist] = useState<Wishlist[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [cartCount, setCartCount] = useState(0)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!mounted) return

      const userId = localStorage.getItem("uzhavan_current_user")
      if (!userId) {
        router.push("/auth/login")
        return
      }

      try {
        const user = await storage.getUserById(userId)
        if (!user || user.userType !== "buyer") {
          router.push("/auth/login")
          return
        }
        setCurrentUser(user)

        const [allSeeds, allWishlist, allOrders, userCart] = await Promise.all([
          storage.getSeeds(),
          storage.getWishlist(),
          storage.getOrders(),
          storage.getCart(userId)
        ])

        setSeeds(allSeeds)
        setWishlist(allWishlist.filter(w => w.buyerId === userId))
        setOrders(allOrders.filter(o => o.buyerId === userId))
        setCartCount(userCart.length)
      } catch (error) {
        console.error("Error loading buyer dashboard data:", error)
      }
    }

    loadDashboardData()
  }, [router, mounted])

  const t = translations[language]

  const filteredSeeds = seeds.filter((seed) => {
    const matchesSearch =
      seed.name[language].toLowerCase().includes(searchTerm.toLowerCase()) ||
      seed.farmer[language].toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || seed.category[language] === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getWishlistSeed = (seedId: string) => seeds.find(s => s.id === seedId)

  const handleRemoveFromWishlist = async (buyerId: string, seedId: string) => {
    await storage.removeFromWishlist(buyerId, seedId)
    setWishlist(prev => prev.filter(item => !(item.buyerId === buyerId && item.seedId === seedId)))
  }

  if (!mounted || !currentUser) return null

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[120px] -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-primary/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="bg-primary p-2 rounded-xl">
              <Leaf className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tighter text-primary">UZHAVAN</span>
          </Link>

          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" className="rounded-full font-bold text-xs" onClick={() => setLanguage(language === "en" ? "ta" : "en")}>
              {language === "en" ? "தமிழ்" : "English"}
            </Button>
            <Link href="/cart">
              <Button variant="outline" size="sm" className="rounded-full font-bold bg-primary/5 border-primary/20">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Vault ({cartCount})
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="mb-12">
          <Badge variant="outline" className="mb-4 rounded-full px-4 py-1 font-bold text-primary border-primary/20 bg-primary/10 backdrop-blur-md">
            {t.dashboard.toUpperCase()}
          </Badge>
          <h2 className="text-6xl font-black text-white tracking-tighter mb-4 italic uppercase">
            {t.welcome}, <span className="text-primary">{currentUser.name.split(' ')[0]}!</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl">
            {language === "en"
              ? "Your gateway to the world's most resilient heritage genetic bank. Preserving history, one seed at a time."
              : "உலகின் மிகவும் மீள்திறன் கொண்ட பாரம்பரிய மரபணு வங்கியின் உங்கள் நுழைவாயில்."}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-12">
          <TabsList className="bg-white/5 p-1.5 rounded-2xl w-full md:w-auto h-auto grid grid-cols-2 md:inline-flex border border-white/10 backdrop-blur-xl">
            <TabsTrigger value="browse" className="rounded-xl px-8 py-4 font-black data-[state=active]:bg-primary data-[state=active]:text-white tracking-widest uppercase text-[10px] transition-all">
              <Search className="h-4 w-4 mr-2" /> {t.browse}
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="rounded-xl px-8 py-4 font-black data-[state=active]:bg-primary data-[state=active]:text-white tracking-widest uppercase text-[10px] transition-all">
              <Heart className="h-4 w-4 mr-2" /> {t.wishlist}
            </TabsTrigger>
            <TabsTrigger value="orders" className="rounded-xl px-8 py-4 font-black data-[state=active]:bg-primary data-[state=active]:text-white tracking-widest uppercase text-[10px] transition-all">
              <History className="h-4 w-4 mr-2" /> {t.orders}
            </TabsTrigger>
            <TabsTrigger value="messages" className="rounded-xl px-8 py-4 font-black data-[state=active]:bg-primary data-[state=active]:text-white tracking-widest uppercase text-[10px] transition-all">
              <MessageCircle className="h-4 w-4 mr-2" /> {t.messages}
            </TabsTrigger>
            <TabsTrigger value="profile" className="rounded-xl px-8 py-4 font-black data-[state=active]:bg-primary data-[state=active]:text-white tracking-widest uppercase text-[10px] transition-all">
              <UserIcon className="h-4 w-4 mr-2" /> {t.profile}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-12">
            <Card className="glass-card border-none rounded-[2rem] p-6 shadow-2xl">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="relative flex-1">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
                  <Input
                    placeholder={t.searchSeeds}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-14 h-16 bg-white/5 border-white/10 rounded-2xl text-lg font-bold text-white placeholder:text-gray-600 focus:ring-primary/20"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-72 h-16 bg-white/5 border-white/10 rounded-2xl font-black tracking-widest uppercase text-[10px] text-white">
                    <Filter className="h-5 w-5 mr-3 text-primary" />
                    <SelectValue placeholder={t.filterBy} />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-white/10 bg-black text-white">
                    <SelectItem value="all" className="font-bold">{t.allCategories}</SelectItem>
                    {seedCategories.map((category, index) => (
                      <SelectItem key={index} value={category[language]} className="font-bold">
                        {category[language]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </Card>

            <AnimatePresence mode="popLayout">
              <motion.div
                layout
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {filteredSeeds.map((seed) => (
                  <motion.div
                    key={seed.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <Card className="glass-card border-none rounded-[2.5rem] overflow-hidden group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500">
                      <div className="aspect-[4/3] relative overflow-hidden">
                        {seed.image ? (
                          <img
                            src={seed.image}
                            alt={seed.name[language]}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full bg-premium-gradient flex items-center justify-center">
                            <Sprout className="h-16 w-16 text-primary/20" />
                          </div>
                        )}
                        <div className="absolute top-6 right-6">
                          <Button size="icon" variant="secondary" className="rounded-2xl bg-white/90 dark:bg-black/50 backdrop-blur-md border-none shadow-xl">
                            <Heart className="h-5 w-5" />
                          </Button>
                        </div>
                        <Badge className="absolute bottom-6 left-6 bg-emerald-500/90 text-white backdrop-blur-md border-none px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase">
                          {seed.tags[0] || t.organic}
                        </Badge>
                      </div>

                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start mb-2">
                          <CardTitle className="text-2xl font-black tracking-tighter">{seed.name[language]}</CardTitle>
                          <div className="flex items-center bg-accent/10 px-2 py-1 rounded-lg">
                            <Star className="h-3 w-3 text-accent fill-accent mr-1" />
                            <span className="text-[10px] font-black text-accent">{seed.rating}</span>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-muted-foreground flex items-center italic">
                          <MapPin className="h-4 w-4 mr-1 text-primary/60" />
                          {seed.location[language]}
                        </p>
                      </CardHeader>

                      <CardContent>
                        <div className="space-y-6">
                          <div className="flex justify-between items-end border-b border-primary/5 pb-4">
                            <div>
                              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Price / KG</p>
                              <span className="text-3xl font-black text-primary italic tracking-tighter">₹{seed.price}</span>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Stock</p>
                              <span className="text-sm font-black">{seed.quantity}</span>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button className="flex-1 h-14 rounded-2xl font-black tracking-widest text-xs shadow-lg shadow-primary/20" asChild>
                              <Link href={`/seed/${seed.id}`}>
                                <Eye className="h-4 w-4 mr-2" /> {t.viewDetails.toUpperCase()}
                              </Link>
                            </Button>
                            <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-2 border-primary/10 hover:bg-primary/5">
                              <MessageCircle className="h-5 w-5 text-primary" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="wishlist" className="space-y-12">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {wishlist.length === 0 ? (
                <div className="col-span-full py-24 text-center glass-card rounded-[3rem] border-none">
                  <Heart className="h-20 w-20 text-muted-foreground/20 mx-auto mb-6" />
                  <h3 className="text-3xl font-black tracking-tighter mb-4 italic">Empty Collection</h3>
                  <p className="text-muted-foreground mb-8">You haven't preserved any seeds in your personal collection yet.</p>
                  <Button onClick={() => setActiveTab("browse")} className="rounded-full px-8 h-12">Explore Marketplace</Button>
                </div>
              ) : (
                wishlist.map((item) => {
                  const seed = getWishlistSeed(item.seedId)
                  if (!seed) return null
                  return (
                    <Card key={item.id} className="glass-card border-none rounded-[2.5rem] p-6">
                      <div className="flex items-center space-x-6">
                        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-muted">
                          <img src={seed.image || "/placeholder.svg"} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xl font-black tracking-tighter leading-tight mb-1">{seed.name[language]}</h4>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">{seed.farmer[language]}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xl font-black text-primary italic">₹{seed.price}</span>
                            <Button size="sm" variant="ghost" className="rounded-full text-destructive font-black text-[10px] tracking-widest uppercase px-0 h-auto" onClick={() => handleRemoveFromWishlist(currentUser.id, seed.id)}>
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <Card className="glass-card border-none rounded-[3rem] p-12 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Package className="h-48 w-48" />
              </div>
              <CardHeader className="px-0 pt-0 pb-12">
                <CardTitle className="text-4xl font-black tracking-tighter italic uppercase text-primary">{t.orderHistory}</CardTitle>
                <CardDescription className="text-lg font-bold">
                  {language === "en"
                    ? "Your journey in seed preservation starts here."
                    : "விதை பாதுகாப்பிற்கான உங்கள் பயணம் இங்கே தொடங்குகிறது."}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <History className="h-16 w-16 text-muted-foreground/20 mx-auto mb-6" />
                    <p className="text-xl font-black italic text-muted-foreground mb-8">
                      {language === "en"
                        ? "No heritage acquisitions recorded."
                        : "பாரம்பரிய கையகப்படுத்துதல்கள் எதுவும் பதிவு செய்யப்படவில்லை."}
                    </p>
                    <Button onClick={() => setActiveTab("browse")} size="lg" className="rounded-2xl h-14 px-8 font-black tracking-widest">
                      SECURE YOUR FIRST SEED <ArrowRight className="h-5 w-5 ml-2" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map(order => (
                      <div key={order.id} className="bg-background/50 p-8 rounded-[2rem] flex flex-col md:flex-row md:items-center justify-between gap-6 border border-primary/5">
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Order Ref</p>
                          <h4 className="text-2xl font-black tracking-tighter mb-4">{order.id}</h4>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary" className="rounded-full font-black uppercase text-[10px] tracking-widest">{order.status}</Badge>
                            <span className="text-xs font-bold text-muted-foreground">{new Date(order.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Investment</p>
                          <span className="text-4xl font-black text-primary italic tracking-tighter mb-4">₹{order.totalAmount}</span>
                          <Button variant="outline" className="rounded-xl font-bold text-xs uppercase tracking-widest">Examine Receipt</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="max-w-4xl mx-auto">
            <Card className="glass-card border-none rounded-[3rem] p-12">
              <CardHeader className="px-0 pt-0 pb-12 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-4xl font-black tracking-tighter italic uppercase text-primary">{t.profile}</CardTitle>
                </div>
                <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center">
                  <UserIcon className="h-10 w-10 text-primary" />
                </div>
              </CardHeader>
              <CardContent className="px-0">
                <div className="grid md:grid-cols-2 gap-12">
                  <div className="bg-background/50 p-8 rounded-[2rem] border border-primary/5">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 block">{language === "en" ? "Legal Name" : "பெயர்"}</label>
                    <p className="text-2xl font-black tracking-tighter italic">{currentUser.name}</p>
                  </div>
                  <div className="bg-background/50 p-8 rounded-[2rem] border border-primary/5">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 block">{language === "en" ? "Residence" : "இடம்"}</label>
                    <p className="text-2xl font-black tracking-tighter italic">{currentUser.location}, {currentUser.district}</p>
                  </div>
                  <div className="bg-background/50 p-8 rounded-[2rem] border border-primary/5">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 block">{language === "en" ? "Encrypted Phone" : "தொலைபேசி"}</label>
                    <p className="text-2xl font-black tracking-tighter italic">{currentUser.phone}</p>
                  </div>
                  <div className="bg-background/50 p-8 rounded-[2rem] border border-primary/5">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 block">{language === "en" ? "Verified Email" : "மின்னஞ்சல்"}</label>
                    <p className="text-2xl font-black tracking-tighter italic">{currentUser.email}</p>
                  </div>
                </div>
                <div className="mt-12 flex justify-end">
                  <Button className="rounded-2xl h-16 px-12 font-black tracking-widest shadow-xl shadow-primary/20">{language === "en" ? "AUTHORIZE EDITS" : "சுயவிவரத்தைத் ஒருங்கமை"}</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
