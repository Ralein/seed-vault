"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sprout, Users, Search, MessageCircle, Star, MapPin, Filter, Moon, Sun, Heart, ArrowRight, Leaf, ShieldCheck, Globe } from "lucide-react"
import Link from "next/link"
import * as storage from "@/lib/storage"
import type { Seed, User } from "@/lib/types"
import { motion, AnimatePresence } from "framer-motion"

const translations = {
  en: {
    title: "Uzhavan",
    fullTitle: "Uzhavan Organic Seed Vault",
    subtitle: "Connecting Traditional Farmers with Seed Buyers",
    description: "Your direct bridge to authentic organic seeds from traditional farmers. Preserving heritage, one seed at a time.",
    farmerPortal: "Farmer Portal",
    buyerPortal: "Buyer Portal",
    farmerDesc: "Monetize your traditional seeds and reach a wider audience of organic enthusiasts.",
    buyerDesc: "Explore a curated collection of authentic organic seeds from trusted local farmers.",
    featuredSeeds: "Heritage Genetic Bank",
    searchPlaceholder: "Search for paddy, millets, pulses...",
    filterBy: "Filter by category",
    allCategories: "All Categories",
    viewDetails: "View Details",
    contactFarmer: "Connect",
    organic: "Organic",
    traditional: "Heritage",
    available: "In Stock",
    perKg: "per kg",
    noSeeds: "Our library is growing. Check back soon for new organic arrivals!",
    addToWishlist: "Save",
    removeFromWishlist: "Saved",
  },
  ta: {
    title: "உழவன்",
    fullTitle: "உழவன் இயற்கை விதை வங்கி",
    subtitle: "பாரம்பரிய விவசாயிகளை விதை வாங்குபவர்களுடன் இணைக்கிறது",
    description: "தமிழ்நாடு முழுவதும் உள்ள பாரம்பரிய விவசாயிகளிடமிருந்து உண்மையான இயற்கை விதைகளுக்கு நேரடி அணுகல்.",
    farmerPortal: "விவசாயி போர்ட்டல்",
    buyerPortal: "வாங்குபவர் போர்ட்டல்",
    farmerDesc: "உங்கள் பாரம்பரிய விதைகளை விற்பனை செய்து இயற்கை ஆர்வலர்களை சென்றடையுங்கள்.",
    buyerDesc: "நம்பகமான உள்ளூர் விவசாயிகளிடமிருந்து உண்மையான இயற்கை விதைகளைத் தேடுங்கள்.",
    featuredSeeds: "உண்மையான விதை வங்கி",
    searchPlaceholder: "நெல், சிறுதானியம், பருப்பு வகைகளைத் தேடுங்கள்...",
    filterBy: "வகையின் அடிப்படையில் வடிகட்டவும்",
    allCategories: "அனைத்து வகைகளும்",
    viewDetails: "விவரங்களைப் பார்க்க",
    contactFarmer: "தொடர்பு",
    organic: "இயற்கை",
    traditional: "பாரம்பரிய",
    available: "இருப்பில் உள்ளது",
    perKg: "கிலோ ஒன்றுக்கு",
    noSeeds: "புதிய விதைகள் விரைவில் சேர்க்கப்படும். காத்திருக்கவும்!",
    addToWishlist: "சேமி",
    removeFromWishlist: "சேமிக்கப்பட்டது",
  },
}

const seedCategories = [
  { en: "Paddy", ta: "நெல்", icon: <Leaf className="h-4 w-4" /> },
  { en: "Millet", ta: "சிறுதானியம்", icon: <Globe className="h-4 w-4" /> },
  { en: "Pulses", ta: "பருப்பு வகைகள்", icon: <ShieldCheck className="h-4 w-4" /> },
  { en: "Vegetables", ta: "காய்கறிகள்", icon: <Sprout className="h-4 w-4" /> },
  { en: "Spices", ta: "மசாலா பொருட்கள்", icon: <ArrowRight className="h-4 w-4" /> },
]

export default function HomePage() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [seeds, setSeeds] = useState<Seed[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [wishlist, setWishlist] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const t = translations[language]

  useEffect(() => {
    const loadData = async () => {
      try {
        const loadedSeeds = await storage.getSeeds()
        setSeeds(loadedSeeds)

        const userId = localStorage.getItem("uzhavan_current_user")
        if (userId) {
          const user = await storage.getUserById(userId)
          setCurrentUser(user)

          if (user && user.userType === "buyer") {
            const wishlistItems = await storage.getWishlist()
            const userWishlist = wishlistItems
              .filter((item: any) => item.buyerId === user.id)
              .map((item: any) => item.seedId)
            setWishlist(userWishlist)
          }
        }
      } catch (error) {
        console.error("Error loading home page data:", error)
      }
    }
    loadData()
  }, [])

  const filteredSeeds = seeds.filter((seed) => {
    const matchesSearch =
      seed.name[language].toLowerCase().includes(searchTerm.toLowerCase()) ||
      seed.farmer[language].toLowerCase().includes(searchTerm.toLowerCase()) ||
      seed.location[language].toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || seed.category[language] === selectedCategory
    return matchesSearch && matchesCategory && seed.status === "active"
  })

  const handleWishlistToggle = async (seedId: string) => {
    if (!currentUser || currentUser.userType !== "buyer") return

    const isInWishlist = wishlist.includes(seedId)
    if (isInWishlist) {
      await storage.removeFromWishlist(currentUser.id, seedId)
      setWishlist((prev) => prev.filter((id) => id !== seedId))
    } else {
      await storage.addToWishlist(currentUser.id, seedId)
      setWishlist((prev) => [...prev, seedId])
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen relative overflow-hidden font-sans">
      {/* Cinematic Hero Video Background - Restricted to Top Area */}
      <div className="absolute top-0 left-0 w-full h-[100vh] -z-20 overflow-hidden pointer-events-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-60 dark:opacity-40 scale-100"
        >
          <source src="/bg.webm" type="video/webm" />
        </video>
        {/* Base dark overlay to replace root background */}
        <div className="absolute inset-0 bg-background/40 -z-10" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-background z-0" />
        <div className="absolute bottom-0 left-0 w-full h-[40vh] bg-gradient-to-t from-background via-background/90 to-transparent z-10" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/5 border-b border-white/5">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center space-x-3"
            >
              <div className="bg-primary/90 p-1.5 rounded-lg shadow-xl shadow-primary/20">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-white uppercase letter-spacing-widest">
                {t.title}
              </h1>
            </motion.div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="rounded-full hidden md:flex font-medium text-[11px] text-white/70 hover:text-white uppercase tracking-wider" onClick={() => setLanguage(language === "en" ? "ta" : "en")}>
                {language === "en" ? "தமிழ்" : "English"}
              </Button>
              {currentUser ? (
                <Link href={currentUser.userType === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard"}>
                  <Button variant="secondary" className="rounded-full font-semibold text-[11px] tracking-widest h-9 px-6 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border-white/10 border">
                    DASHBOARD
                  </Button>
                </Link>
              ) : (
                <Link href="/auth/login">
                  <Button className="rounded-full font-semibold text-[11px] tracking-widest h-9 px-6 shadow-lg shadow-primary/20">
                    SIGN IN
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center px-6">
        <div className="container mx-auto text-center relative z-10 pt-10">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Badge variant="outline" className="mb-6 rounded-full px-5 py-1.5 bg-white/5 text-white/80 border-white/10 uppercase tracking-[0.2em] text-[10px] font-medium backdrop-blur-sm">
              Authentic Genetic Heritage
            </Badge>
            <h2 className="text-6xl md:text-8xl lg:text-9xl font-bold text-white mb-8 leading-[1.05] tracking-tight max-w-6xl mx-auto drop-shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
              {t.subtitle}
            </h2>
            <p className="text-xl md:text-2xl text-white/80 mb-14 max-w-3xl mx-auto leading-relaxed font-light drop-shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
              {t.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="flex flex-col md:flex-row items-center justify-center gap-4"
          >
            <Link href="/buyer/dashboard">
              <Button size="lg" className="rounded-full px-10 h-14 text-sm font-semibold tracking-wide shadow-xl shadow-primary/30">
                Explore Marketplace
              </Button>
            </Link>
            <Link href="/farmer/dashboard">
              <Button size="lg" variant="outline" className="rounded-full px-10 h-14 text-sm font-semibold tracking-wide bg-white/5 text-white border-white/10 hover:bg-white/10 backdrop-blur-sm">
                For Farmers
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Product Discovery Section */}
      <section className="py-24 px-6 relative z-10">
        <div className="container mx-auto">
          <div className="flex flex-col items-center mb-16">
            <h3 className="text-2xl md:text-4xl font-bold text-foreground mb-10 tracking-tight">{t.featuredSeeds}</h3>

            <div className="flex flex-col md:flex-row gap-3 w-full max-w-4xl bg-muted/50 p-2 rounded-2xl border border-border/50 backdrop-blur-xl">
              <div className="relative flex-1 group">
                <Search className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input
                  placeholder={t.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-11 h-11 border-none bg-transparent focus-visible:ring-0 text-md rounded-xl"
                />
              </div>
              <div className="h-11 w-px bg-border/50 hidden md:block" />
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-56 h-11 border-none bg-transparent focus:ring-0 text-sm font-medium">
                  <div className="flex items-center">
                    <Filter className="h-3.5 w-3.5 mr-2 opacity-50" />
                    <SelectValue placeholder={t.filterBy} />
                  </div>
                </SelectTrigger>
                <SelectContent className="rounded-xl shadow-2xl border-border/50 backdrop-blur-xl">
                  <SelectItem value="all" className="font-medium">{t.allCategories}</SelectItem>
                  {seedCategories.map((cat, idx) => (
                    <SelectItem key={idx} value={cat[language]} className="py-2.5">
                      <div className="flex items-center space-x-2">
                        <span className="opacity-50">{cat.icon}</span>
                        <span>{cat[language]}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {filteredSeeds.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-6xl mx-auto"
              >
                <div className="grid md:grid-cols-2 gap-12 items-center bg-card/30 backdrop-blur-md rounded-[2.5rem] p-8 md:p-12 border border-white/5 overflow-hidden relative group">
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-700" />

                  <div className="space-y-8 relative z-10">
                    <div className="space-y-4">
                      <Badge variant="outline" className="rounded-full px-4 py-1 bg-primary/10 text-primary border-primary/20 text-[10px] font-bold tracking-widest uppercase">
                        Archive Preview
                      </Badge>
                      <h4 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
                        Genetic Preservation Library
                      </h4>
                      <p className="text-muted-foreground leading-relaxed font-medium">
                        Explore our digital archive of traditional seeds. We are currently updating our active marketplace with new arrivals from farmers across the region.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <p className="text-2xl font-bold text-foreground">120+</p>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Varieties Vaulted</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-2xl font-bold text-foreground">42</p>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Partner Districts</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-muted overflow-hidden">
                            <img src={`/placeholder-user.jpg`} alt="User" className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-muted-foreground font-medium">Joined by 200+ Conservationists</p>
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="aspect-[4/5] bg-gradient-to-tr from-primary/10 to-transparent rounded-[2rem] border border-white/5 overflow-hidden flex items-center justify-center group-hover:border-primary/20 transition-all duration-500">
                      <Leaf className="h-24 w-24 text-primary/20 group-hover:scale-110 transition-all duration-500 group-hover:rotate-12" />

                      <div className="absolute bottom-6 left-6 right-6 p-5 bg-background/60 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                        <p className="text-xs font-bold text-foreground mb-1">Upcoming Arrival</p>
                        <p className="text-[10px] text-muted-foreground font-medium">Bhavani Kavuni Traditional Rice</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredSeeds.map((seed) => (
                  <motion.div
                    key={seed.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                  >
                    <Card className="group h-full flex flex-col border border-border/40 overflow-hidden hover:border-primary/30 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-primary/5 bg-card/50 backdrop-blur-sm">
                      <div className="aspect-[16/10] relative bg-muted overflow-hidden">
                        {seed.image ? (
                          <img
                            src={seed.image}
                            alt={seed.name[language]}
                            className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Leaf className="h-10 w-10 text-muted-foreground/10" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                          {seed.organic && (
                            <Badge className="bg-emerald-500/80 text-white backdrop-blur-md border-none px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                              {t.organic}
                            </Badge>
                          )}
                          {seed.traditional && (
                            <Badge className="bg-amber-500/80 text-white backdrop-blur-md border-none px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                              {t.traditional}
                            </Badge>
                          )}
                        </div>
                        {currentUser?.userType === "buyer" && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="absolute top-3 right-3 h-8 w-8 bg-black/10 hover:bg-black/20 backdrop-blur-md rounded-full text-white"
                            onClick={() => handleWishlistToggle(seed.id)}
                          >
                            <Heart className={`h-4 w-4 ${wishlist.includes(seed.id) ? "fill-primary text-primary" : ""}`} />
                          </Button>
                        )}
                      </div>

                      <CardHeader className="p-5 pb-2">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                            {seed.name[language]}
                          </CardTitle>
                          {seed.rating > 0 && (
                            <div className="flex items-center text-amber-500">
                              <Star className="h-3.5 w-3.5 fill-amber-500 mr-1" />
                              <span className="text-xs font-bold">{seed.rating}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center mt-1 text-muted-foreground text-xs font-medium">
                          <MapPin className="h-3 w-3 mr-1 opacity-50" />
                          {seed.location[language]}
                        </div>
                      </CardHeader>

                      <CardContent className="p-5 flex-1 flex flex-col pt-0">
                        <div className="mt-auto space-y-4">
                          <div className="flex justify-between items-end border-t border-border/50 pt-4">
                            <div>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-0.5">{t.perKg}</p>
                              <span className="text-2xl font-bold text-foreground">₹{seed.price}</span>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-0.5">{t.available}</p>
                              <span className="text-sm font-semibold text-foreground">{seed.quantity}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <Link href={`/seed/${seed.id}`} className="w-full">
                              <Button className="w-full rounded-lg h-10 text-[11px] font-bold uppercase tracking-wider">
                                {t.viewDetails}
                              </Button>
                            </Link>
                            <Button variant="outline" className="rounded-lg h-10 text-[11px] font-bold uppercase tracking-wider border-border/50 hover:bg-muted">
                              <MessageCircle className="h-3.5 w-3.5 mr-2" />
                              {t.contactFarmer}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-20 relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 border-b border-white/5 pb-16">
            <div className="max-w-xs">
              <div className="flex items-center space-x-2 mb-6 text-primary">
                <Leaf className="h-6 w-6" />
                <span className="text-xl font-bold tracking-tight uppercase">{t.title}</span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {language === "en"
                  ? "Preserving traditional seeds, connecting communities, and honoring the heritage of organic farming."
                  : "பாரம்பரிய விதைகளைப் பாதுகாத்தல், சமூகங்களை இணைத்தல் மற்றும் இயற்கை விவசாயத்தின் பாரம்பரியத்தை கௌரவித்தல்."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-12">
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bold text-primary mb-1 tracking-tighter">50+</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-center">Heritage Farmers</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bold text-primary mb-1 tracking-tighter">200+</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-center">Traditional Varieties</span>
              </div>
            </div>
          </div>
          <div className="pt-8 text-center text-muted-foreground text-[10px] font-medium uppercase tracking-[0.2em]">
            © {new Date().getFullYear()} {t.title} Genetic Library. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
