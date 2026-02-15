"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sprout, Users, Search, MessageCircle, Star, MapPin, Filter, Moon, Sun, Heart, ArrowRight, Leaf, ShieldCheck, Globe } from "lucide-react"
import { useTheme } from "next-themes"
import Link from "next/link"
import { storage } from "@/lib/storage"
import type { Seed, User } from "@/lib/types"
import { motion, AnimatePresence } from "framer-motion"

const translations = {
  en: {
    title: "Uzhavan",
    fullTitle: "Uzhavan Organic Seed Vault",
    subtitle: "Connecting Traditional Farmers with Seed Buyers",
    description: "Your direct bridge to authentic organic seeds from traditional farmers across Tamil Nadu. Preserving heritage, one seed at a time.",
    farmerPortal: "Farmer Portal",
    buyerPortal: "Buyer Portal",
    farmerDesc: "Monetize your traditional seeds and reach a wider audience of organic enthusiasts.",
    buyerDesc: "Explore a curated collection of authentic organic seeds from trusted local farmers.",
    featuredSeeds: "Authentic Genetic Bank",
    searchPlaceholder: "Search for paddy, millets, pulses...",
    filterBy: "Filter by category",
    allCategories: "All Categories",
    viewDetails: "View Heritage",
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
  const { theme, setTheme } = useTheme()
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
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Cinematic Hero Video Background */}
      <div className="absolute top-0 left-0 w-full h-[110vh] -z-20 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-70 dark:opacity-50 scale-110 translate-y-[-5%]"
        >
          <source src="/converted_A_cinematic_macro_202602151339_8xbq9.mp4.webm" type="video/webm" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-background z-0" />
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-background to-transparent z-10" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center space-x-3"
            >
              <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
                <Leaf className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-black tracking-tighter text-glow text-white">
                {t.title.toUpperCase()}
              </h1>
            </motion.div>

            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/10" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
              <Button variant="outline" size="sm" className="rounded-full hidden md:flex font-black text-[10px] text-white border-white/20 hover:bg-white/10" onClick={() => setLanguage(language === "en" ? "ta" : "en")}>
                {language === "en" ? "தமிழ்" : "English"}
              </Button>
              {currentUser ? (
                <div className="flex items-center space-x-2">
                  <Link href={currentUser.userType === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard"}>
                    <Button className="rounded-full font-black text-xs tracking-widest shadow-2xl shadow-primary/40 h-11 px-8">DASHBOARD</Button>
                  </Link>
                </div>
              ) : (
                <Link href="/auth/login">
                  <Button className="rounded-full font-black text-xs tracking-widest shadow-2xl shadow-primary/40 h-11 px-8">LOGIN</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-4">
        <div className="container mx-auto text-center relative z-10 pt-20">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <Badge variant="secondary" className="mb-8 rounded-full px-8 py-2 bg-primary/20 text-primary border-primary/30 uppercase tracking-[0.3em] text-[10px] font-black backdrop-blur-md">
              Preserving Tamil Heritage
            </Badge>
            <h2 className="text-6xl md:text-9xl font-black text-white mb-8 leading-[0.9] tracking-tighter drop-shadow-2xl">
              {t.subtitle.split(' ').map((word, i) => (
                <span key={i} className={i % 2 === 0 ? "text-primary italic" : ""}>{word}{' '}</span>
              ))}
            </h2>
            <p className="text-xl md:text-2xl text-white/80 mb-16 max-w-4xl mx-auto leading-relaxed font-medium drop-shadow-md">
              {t.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto"
          >
            <Card className="group relative overflow-hidden glass-card hover:border-primary/50 transition-all duration-500 cursor-pointer">
              <Link href="/farmer/dashboard">
                <CardHeader className="text-center p-10">
                  <div className="mx-auto w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary transition-all duration-500">
                    <Sprout className="h-10 w-10 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <CardTitle className="text-3xl font-black text-primary mb-2 tracking-tighter uppercase">{t.farmerPortal}</CardTitle>
                  <CardDescription className="text-base text-muted-foreground">{t.farmerDesc}</CardDescription>
                </CardHeader>
              </Link>
            </Card>

            <Card className="group relative overflow-hidden glass-card hover:border-primary/50 transition-all duration-500 cursor-pointer">
              <Link href="/buyer/dashboard">
                <CardHeader className="text-center p-10">
                  <div className="mx-auto w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary transition-all duration-500">
                    <Users className="h-10 w-10 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <CardTitle className="text-3xl font-black text-primary mb-2 tracking-tighter uppercase">{t.buyerPortal}</CardTitle>
                  <CardDescription className="text-base text-muted-foreground">{t.buyerDesc}</CardDescription>
                </CardHeader>
              </Link>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Product Discovery Section */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="flex flex-col items-center mb-16">
            <h3 className="text-3xl md:text-5xl font-black text-foreground mb-8 tracking-tighter uppercase italic">{t.featuredSeeds}</h3>

            <div className="flex flex-col md:flex-row gap-4 w-full max-w-3xl bg-background p-3 rounded-2xl shadow-2xl shadow-primary/5 border border-primary/10">
              <div className="relative flex-1 group">
                <Search className="absolute left-4 top-4 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder={t.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 border-none focus-visible:ring-0 text-lg rounded-xl"
                />
              </div>
              <div className="h-12 w-px bg-border hidden md:block" />
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-56 h-12 border-none focus:ring-0 text-md font-bold text-primary">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder={t.filterBy} />
                </SelectTrigger>
                <SelectContent className="rounded-2xl shadow-2xl border-primary/10">
                  <SelectItem value="all" className="font-bold">{t.allCategories}</SelectItem>
                  {seedCategories.map((cat, idx) => (
                    <SelectItem key={idx} value={cat[language]} className="py-3">
                      <div className="flex items-center space-x-2">
                        {cat.icon}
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
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-20 bg-background/50 rounded-3xl border border-dashed border-primary/20"
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                >
                  <Leaf className="h-20 w-20 text-muted-foreground/30 mx-auto mb-6" />
                </motion.div>
                <p className="text-muted-foreground text-xl font-medium max-w-md mx-auto">{t.noSeeds}</p>
                {!currentUser && (
                  <Link href="/auth/register" className="inline-block mt-8">
                    <Button size="lg" className="rounded-full px-12 font-black tracking-widest h-14 shadow-xl shadow-primary/20">BECOME A MEMBER</Button>
                  </Link>
                )}
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {filteredSeeds.map((seed) => (
                  <motion.div
                    key={seed.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <Card className="group h-full flex flex-col glass-card border-none overflow-hidden hover:translate-y-[-8px] transition-all duration-500 shadow-2xl hover:shadow-primary/10">
                      <div className="aspect-[4/3] relative bg-muted/50 overflow-hidden bg-premium-gradient">
                        {seed.image ? (
                          <img
                            src={seed.image}
                            alt={seed.name[language]}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Leaf className="h-16 w-16 text-primary/10" />
                          </div>
                        )}
                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                          {seed.organic && (
                            <Badge className="bg-emerald-500/90 text-white backdrop-blur-md border-none px-3 py-1 text-[10px] font-black uppercase tracking-tight">
                              {t.organic}
                            </Badge>
                          )}
                          {seed.traditional && (
                            <Badge className="bg-amber-500/90 text-white backdrop-blur-md border-none px-3 py-1 text-[10px] font-black uppercase tracking-tight">
                              {t.traditional}
                            </Badge>
                          )}
                        </div>
                        {currentUser?.userType === "buyer" && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 backdrop-blur-xl rounded-full transition-all"
                            onClick={() => handleWishlistToggle(seed.id)}
                          >
                            <Heart className={`h-5 w-5 ${wishlist.includes(seed.id) ? "fill-primary text-primary" : "text-white"}`} />
                          </Button>
                        )}
                      </div>

                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start mb-2">
                          <CardTitle className="text-2xl font-black text-foreground group-hover:text-primary transition-colors leading-tight">
                            {seed.name[language]}
                          </CardTitle>
                          {seed.rating > 0 && (
                            <div className="flex items-center bg-accent/10 px-2 py-1 rounded-lg">
                              <Star className="h-4 w-4 text-accent fill-accent mr-1" />
                              <span className="text-xs font-black text-accent">{seed.rating}</span>
                            </div>
                          )}
                        </div>
                        <p className="text-xs font-bold text-muted-foreground flex items-center tracking-wide">
                          <MapPin className="h-3 w-3 mr-1 text-primary" />
                          {seed.location[language].toUpperCase()}
                        </p>
                      </CardHeader>

                      <CardContent className="flex-1 flex flex-col">
                        <div className="mt-auto space-y-6">
                          <div className="flex justify-between items-end border-b border-white/10 pb-4">
                            <div>
                              <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Price per unit</p>
                              <span className="text-3xl font-black text-primary tracking-tighter italic">
                                ₹{seed.price}
                              </span>
                              <span className="text-xs font-bold text-muted-foreground ml-1">{t.perKg}</span>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Availability</p>
                              <span className="text-sm font-black text-foreground">{seed.quantity} {t.available}</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3 bg-primary/5 p-3 rounded-xl border border-primary/10">
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-black text-primary text-xs italic">
                              {seed.farmer[language].charAt(0)}
                            </div>
                            <div>
                              <p className="text-[8px] font-black text-muted-foreground uppercase leading-none mb-1">Cultivated by</p>
                              <p className="text-xs font-bold text-foreground leading-none">{seed.farmer[language]}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <Button className="rounded-xl font-black tracking-widest h-11 text-[10px] group-hover:shadow-primary/30 group-hover:shadow-lg transition-all uppercase">
                              {t.viewDetails}
                            </Button>
                            <Button variant="outline" className="rounded-xl font-black tracking-widest border-2 h-11 text-[10px] bg-transparent uppercase hover:bg-primary/5">
                              <MessageCircle className="h-4 w-4 mr-2" />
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
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center"
          >
            <div className="bg-primary p-4 rounded-3xl mb-8 rotate-12">
              <Leaf className="h-10 w-10 text-background" />
            </div>
            <h2 className="text-4xl font-black mb-4 tracking-tighter uppercase italic">{t.title}</h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-10 text-lg">
              {language === "en"
                ? "Preserving traditional seeds, connecting communities, and honoring the heritage of organic farming."
                : "பாரம்பரிய விதைகளைப் பாதுகாத்தல், சமூகங்களை இணைத்தல் மற்றும் இயற்கை விவசாயத்தின் பாரம்பரியத்தை கௌரவித்தல்."}
            </p>
            <div className="flex flex-wrap justify-center gap-8 border-t border-white/5 pt-10 w-full max-w-2xl">
              <div className="flex flex-col items-center">
                <span className="text-3xl font-black text-primary italic">50+</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Heritage Farmers</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-black text-primary italic">200+</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Traditional Varieties</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-3xl font-black text-primary italic">10K+</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Seed Inquiries</span>
              </div>
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  )
}
