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
    title: "SEEDVAULT",
    fullTitle: "Genetic Heritage Seed Vault",
    subtitle: "THE GENETIC ARCHIVE OF TRADITIONAL AGRICULTURE",
    description: "Your direct bridge to authentic organic seeds from traditional farmers. Preserving heritage, one seed at a time.",
    farmerPortal: "Farmer Portal",
    buyerPortal: "Buyer Portal",
    farmerDesc: "Monetize your traditional seeds and reach a wider audience of organic enthusiasts.",
    buyerDesc: "Explore a curated collection of authentic organic seeds from trusted local farmers.",
    featuredSeeds: "Heritage Genetic Bank",
    searchPlaceholder: "SEARCH VAULT: Paddy, Millets, Pulses...",
    filterBy: "Filter by category",
    allCategories: "All Categories",
    viewDetails: "ACCESS VAULT",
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
    title: "விதை பெட்டகம்",
    fullTitle: "மரபணு பாரம்பரிய விதை பெட்டகம்",
    subtitle: "பாரம்பரிய விவசாயத்தின் மரபணு காப்பகம்",
    description: "தமிழ்நாடு முழுவதும் உள்ள பாரம்பரிய விவசாயிகளிடமிருந்து உண்மையான இயற்கை விதைகளுக்கு நேரடி அணுகல்.",
    farmerPortal: "விவசாயி போர்ட்டல்",
    buyerPortal: "வாங்குபவர் போர்ட்டல்",
    farmerDesc: "உங்கள் பாரம்பரிய விதைகளை விற்பனை செய்து இயற்கை ஆர்வலர்களை சென்றடையுங்கள்.",
    buyerDesc: "நம்பகமான உள்ளூர் விவசாயிகளிடமிருந்து உண்மையான இயற்கை விதைகளைத் தேடுங்கள்.",
    featuredSeeds: "உண்மையான விதை வங்கி",
    searchPlaceholder: "பெட்டகத்தைத் தேடுங்கள்: நெல், சிறுதானியம்...",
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
    <div className="min-h-screen relative overflow-hidden">
      {/* Cinematic Hero Video Background */}
      <div className="absolute top-0 left-0 w-full h-[100vh] -z-20 overflow-hidden pointer-events-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-100 scale-[1.05] object-[center_top] transition-opacity duration-1000"
        >
          <source src="/bg.webm" type="video/webm" />
        </video>
        {/* Balanced Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black z-[-5]" />
        <div className="absolute bottom-0 left-0 w-full h-[60vh] bg-gradient-to-t from-black via-black/90 to-transparent z-[-4]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-background/10 border-b border-white/5">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center space-x-3 group cursor-pointer"
            >
              <div className="bg-emerald-500/20 p-2 rounded-xl group-hover:scale-110 transition-transform border border-emerald-500/20">
                <Leaf className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-black tracking-tighter text-white uppercase leading-none italic underline decoration-emerald-500/50 decoration-2 underline-offset-4">
                  {t.title}
                </h1>
                <span className="text-[8px] text-emerald-500/50 font-black tracking-[0.4em] uppercase mt-1.5 ml-0.5 whitespace-nowrap">Genetic Heritage Vault</span>
              </div>
            </motion.div>

            <div className="flex items-center space-x-6">


              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl font-black text-[10px] tracking-widest h-10 px-6 bg-white/5 text-gray-400 hover:text-white transition-all border border-white/5"
                onClick={() => setLanguage(language === "en" ? "ta" : "en")}
              >
                {language === "en" ? "தமிழ்" : "English"}
              </Button>

              {currentUser ? (
                <div className="flex items-center space-x-4">
                  <Link href="/scan">
                    <Button variant="ghost" className="text-gray-500 hover:text-emerald-400 font-black text-[10px] tracking-widest uppercase italic">
                      AI SCAN
                    </Button>
                  </Link>
                  <Link href="/tools/dosage">
                    <Button variant="ghost" className="text-gray-500 hover:text-emerald-400 font-black text-[10px] tracking-widest uppercase italic">
                      DOSAGE
                    </Button>
                  </Link>
                  <Link href={currentUser.userType === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard"}>
                    <Button className="rounded-xl font-black text-[10px] tracking-[0.2em] h-10 px-6 bg-emerald-600 text-black hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/10 italic">
                      DASHBOARD
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link href="/auth/login">
                  <Button className="rounded-xl font-black text-[10px] tracking-[0.2em] h-10 px-8 bg-white text-black hover:bg-emerald-500 transition-all uppercase italic">
                    SIGN IN
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex flex-col items-center justify-center px-6 ">
        <div className="container mx-auto text-center relative z-10 pt-10">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <Badge variant="outline" className="mb-8 px-6 py-2 rounded-xl border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-[10px] font-black uppercase tracking-[0.4em] inline-flex items-center gap-3 backdrop-blur-sm">
              <Star className="h-4 w-4 fill-emerald-400" />
              Genetic Archive Access
            </Badge>
            <h2 className="text-7xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-[0.9] tracking-tighter max-w-5xl mx-auto drop-shadow-2xl uppercase italic underline decoration-emerald-500/20 decoration-8 underline-offset-[-8px]">
              {t.subtitle}
            </h2>
            <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed font-black uppercase tracking-[0.1em]">
              {t.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <Link href="/scan" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto rounded-[2rem] px-12 h-16 text-xs font-black uppercase tracking-[0.3em] shadow-2xl shadow-emerald-500/30 bg-emerald-600 text-black hover:bg-emerald-500 hover:scale-[1.05] active:scale-[0.95] transition-all italic">
                Plant Scan AI
              </Button>
            </Link>
            <Link href="/tools/dosage" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-[2rem] px-12 h-16 text-xs font-black uppercase tracking-[0.3em] bg-white/5 text-white border-white/10 hover:bg-white/10 backdrop-blur-sm italic">
                Dosage Tools
              </Button>
            </Link>
            <Link href="/buyer/dashboard" className="w-full sm:w-auto">
              <Button size="lg" variant="ghost" className="w-full sm:w-auto rounded-full px-12 h-16 text-xs font-black uppercase tracking-[0.3em] text-gray-500 hover:text-white hover:bg-white/5 italic">
                MARKETPLACE
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Grid */}
      <section className="py-24 px-6 bg-black relative">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-none mb-4 text-[10px] font-black uppercase tracking-[0.3em] rounded-xl px-4 py-1.5 italic">Heritage Genetics</Badge>
              <h3 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase italic underline decoration-emerald-500/20 decoration-8 underline-offset-[-4px]">
                {t.featuredSeeds}
              </h3>
            </div>
          </div>

          {/* Search & Filter Bar - Now Inside */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="glass-card p-4 rounded-[2rem] flex flex-col md:flex-row gap-4 items-center mb-16 border-white/5 shadow-2xl"
          >
            <div className="relative flex-1 w-full group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600 group-focus-within:text-emerald-400 transition-colors" />
              <Input
                placeholder={t.searchPlaceholder}
                className="w-full pl-14 h-16 bg-white/5 border-white/5 focus:border-emerald-500/30 focus:ring-emerald-500/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white placeholder:text-gray-600 transition-all italic"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-56 h-16 bg-white/5 border-white/5 rounded-2xl text-white font-black text-[10px] uppercase tracking-[0.2em] italic px-8">
                  <SelectValue placeholder={t.filterBy} />
                </SelectTrigger>
                <SelectContent className="glass-card border-white/10 rounded-2xl text-white">
                  <SelectItem value="all" className="font-black text-[10px] uppercase tracking-[0.2em] h-10 italic">{t.allCategories}</SelectItem>
                  {seedCategories.map((cat) => (
                    <SelectItem key={cat.en} value={cat.en} className="font-black text-[10px] uppercase tracking-[0.2em] h-10 italic">
                      {cat[language].toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredSeeds.length > 0 ? (
                filteredSeeds.map((seed, index) => (
                  <motion.div
                    key={seed.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    viewport={{ once: true }}
                  >
                    <Card className="glass-card overflow-hidden group border-white/5 hover:border-emerald-500/30 rounded-[2rem] transition-all duration-500">
                      <div className="aspect-[16/10] relative overflow-hidden bg-white/5">
                        <img
                          src={seed.image || "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=800"}
                          alt={seed.name[language]}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute top-6 left-6 flex flex-col gap-2">
                          <Badge className="bg-emerald-600 text-black border-none py-1.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] italic skew-x-[-12deg] shadow-2xl">{seed.category[language].toUpperCase()}</Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`absolute top-6 right-6 rounded-2xl w-10 h-10 glass border border-white/10 ${wishlist.includes(seed.id) ? "text-emerald-400" : "text-gray-500 hover:text-white"}`}
                          onClick={() => handleWishlistToggle(seed.id)}
                        >
                          <Heart className={`h-4 w-4 ${wishlist.includes(seed.id) ? "fill-current" : ""}`} />
                        </Button>
                      </div>
                      <CardHeader className="p-8">
                        <div className="flex justify-between items-start mb-2">
                          <CardTitle className="text-2xl font-black text-white group-hover:text-emerald-400 transition-colors uppercase tracking-tight italic">
                            {seed.name[language]}
                          </CardTitle>
                          <span className="text-emerald-400 font-black text-lg italic tracking-tighter">₹{seed.price}</span>
                        </div>
                        <CardDescription className="text-gray-600 font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
                          {seed.farmer[language].toUpperCase()} • {seed.location[language].toUpperCase()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-8 pb-8">
                        <Link href={`/seed/${seed.id}`}>
                          <Button className="w-full rounded-2xl h-12 bg-white/5 border border-white/5 text-white hover:bg-emerald-500 hover:text-black font-black text-[10px] uppercase tracking-[0.2em] transition-all italic">
                            {t.viewDetails}
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full text-center py-20 glass-card rounded-2xl">
                  <p className="text-white/40 text-sm font-medium">{t.noSeeds}</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-16 px-6 border-t border-white/5">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12">
            <div className="max-w-xs">
              <div className="flex items-center space-x-3 mb-8 group">
                <div className="bg-emerald-500/20 p-2 rounded-xl border border-white/10">
                  <Leaf className="h-5 w-5 text-emerald-400" />
                </div>
                <h1 className="text-2xl font-black tracking-tighter text-white uppercase italic underline decoration-emerald-500/50 decoration-2 underline-offset-4">{t.title}</h1>
              </div>
              <p className="text-gray-600 text-[10px] font-black uppercase leading-relaxed tracking-[0.2em]">
                Empowering traditional farmers and preserving genetic heritage through a decentralized vault.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-12">
              <div>
                <h4 className="text-white font-bold text-[10px] uppercase tracking-widest mb-6">Explore</h4>
                <ul className="flex flex-col gap-3">
                  {["Marketplace", "Communities", "About"].map((item) => (
                    <li key={item}><Link href="#" className="text-white/30 hover:text-white text-xs font-medium transition-colors">{item}</Link></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-white font-bold text-[10px] uppercase tracking-widest mb-6">Legal</h4>
                <ul className="flex flex-col gap-3">
                  {["Privacy", "Terms", "Contact"].map((item) => (
                    <li key={item}><Link href="#" className="text-white/30 hover:text-white text-xs font-medium transition-colors">{item}</Link></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/5">
            <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest">
              © 2026 Uzhavan. All rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
