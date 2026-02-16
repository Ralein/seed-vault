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
              <div className="bg-primary p-2 rounded-lg shadow-xl shadow-primary/20 group-hover:rotate-6 transition-transform duration-300">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold tracking-tight text-white uppercase leading-none">
                  {t.title}
                </h1>
                <span className="text-[10px] text-primary/60 font-bold tracking-widest uppercase mt-0.5">Seed Vault</span>
              </div>
            </motion.div>

            <div className="flex items-center space-x-6">


              <Button
                variant="ghost"
                size="sm"
                className="rounded-full font-bold text-[10px] tracking-widest h-9 px-6 bg-white text-black hover:bg-primary hover:text-white transition-all"
                onClick={() => setLanguage(language === "en" ? "ta" : "en")}
              >
                {language === "en" ? "தமிழ்" : "English"}
              </Button>

              {currentUser ? (
                <div className="flex items-center space-x-4">
                  <Link href="/scan">
                    <Button variant="ghost" className="text-white/60 hover:text-white font-bold text-[10px] tracking-widest uppercase">
                      AI Scan
                    </Button>
                  </Link>
                  <Link href="/tools/dosage">
                    <Button variant="ghost" className="text-white/60 hover:text-white font-bold text-[10px] tracking-widest uppercase">
                      Dosage
                    </Button>
                  </Link>
                  <Link href={currentUser.userType === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard"}>
                    <Button className="rounded-full font-bold text-[10px] tracking-widest h-9 px-6 bg-primary/90 text-primary-foreground hover:bg-primary transition-all shadow-lg shadow-primary/10">
                      DASHBOARD
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link href="/auth/login">
                  <Button className="rounded-full font-bold text-[10px] tracking-widest h-9 px-6 bg-white text-black hover:bg-primary hover:text-white transition-all">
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
            <Badge variant="outline" className="mb-8 px-4 py-1 rounded-full border-primary/20 bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2 backdrop-blur-sm">
              <Star className="h-3 w-3 fill-primary" />
              Heritage Preservation
            </Badge>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-[1.1] tracking-tight max-w-4xl mx-auto drop-shadow-lg">
              {t.subtitle}
            </h2>
            <p className="text-base md:text-lg text-white mb-10 max-w-2xl mx-auto leading-relaxed font-medium">
              {t.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/scan" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto rounded-full px-10 h-14 text-xs font-bold uppercase tracking-widest shadow-xl shadow-primary/20 bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all">
                Plant Scan AI
              </Button>
            </Link>
            <Link href="/tools/dosage" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full px-10 h-14 text-xs font-bold uppercase tracking-widest bg-white/5 text-white border-white/10 hover:bg-white/10 backdrop-blur-sm">
                Dosage Tools
              </Button>
            </Link>
            <Link href="/buyer/dashboard" className="w-full sm:w-auto">
              <Button size="lg" variant="ghost" className="w-full sm:w-auto rounded-full px-10 h-14 text-xs font-bold uppercase tracking-widest text-white/60 hover:text-white hover:bg-white/5">
                Marketplace
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Grid */}
      <section className="py-24 px-6 bg-black relative">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <Badge className="bg-primary/10 text-primary border-none mb-3 text-[9px] font-bold uppercase tracking-widest rounded-full px-3">Heritage Genetics</Badge>
              <h3 className="text-3xl md:text-4xl font-bold text-white tracking-tight uppercase">
                {t.featuredSeeds}
              </h3>
            </div>
          </div>

          {/* Search & Filter Bar - Now Inside */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="glass-card p-3 rounded-2xl flex flex-col md:flex-row gap-3 items-center mb-12"
          >
            <div className="relative flex-1 w-full group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 group-focus-within:text-primary transition-colors" />
              <Input
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 h-12 bg-white/5 border-white/5 focus:border-primary/30 focus:ring-primary/10 rounded-xl text-sm text-white placeholder:text-white/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-48 h-12 bg-white/5 border-white/5 rounded-xl text-white font-bold text-[10px] uppercase tracking-widest">
                  <SelectValue placeholder={t.filterBy} />
                </SelectTrigger>
                <SelectContent className="bg-background border-white/10 rounded-xl">
                  <SelectItem value="all" className="font-bold text-[10px] uppercase tracking-widest">{t.allCategories}</SelectItem>
                  {seedCategories.map((cat) => (
                    <SelectItem key={cat.en} value={cat.en} className="font-bold text-[10px] uppercase tracking-widest">
                      {cat[language]}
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
                    <Card className="glass-card overflow-hidden group border-white/5 hover:border-primary/20 rounded-2xl">
                      <div className="aspect-[16/10] relative overflow-hidden bg-white/5">
                        <img
                          src={seed.image || "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=800"}
                          alt={seed.name[language]}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                          <Badge className="bg-black/40 backdrop-blur-md text-white border-none py-1 px-2 rounded-lg text-[9px] font-bold uppercase tracking-widest">{seed.category[language]}</Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`absolute top-4 right-4 rounded-full w-9 h-9 glass ${wishlist.includes(seed.id) ? "text-primary" : "text-white/40"}`}
                          onClick={() => handleWishlistToggle(seed.id)}
                        >
                          <Heart className={`h-4 w-4 ${wishlist.includes(seed.id) ? "fill-current" : ""}`} />
                        </Button>
                      </div>
                      <CardHeader className="p-6">
                        <div className="flex justify-between items-start mb-1">
                          <CardTitle className="text-xl font-bold text-white group-hover:text-primary transition-colors uppercase tracking-tight">
                            {seed.name[language]}
                          </CardTitle>
                          <span className="text-primary font-bold text-sm">₹{seed.price}</span>
                        </div>
                        <CardDescription className="text-white/30 font-medium text-[10px] uppercase tracking-wider flex items-center gap-2">
                          {seed.farmer[language]} • {seed.location[language]}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-6 pb-6">
                        <Link href={`/seeds/${seed.id}`}>
                          <Button className="w-full rounded-xl h-10 bg-white/5 border border-white/5 text-white hover:bg-white/10 font-bold text-[10px] uppercase tracking-widest">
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
              <div className="flex items-center space-x-2 mb-6">
                <Leaf className="h-5 w-5 text-primary" />
                <h1 className="text-lg font-bold tracking-tight text-white uppercase">{t.title}</h1>
              </div>
              <p className="text-white/30 text-xs font-medium leading-relaxed">
                Empowering traditional farmers and preserving organic heritage through a decentralized marketplace.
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
