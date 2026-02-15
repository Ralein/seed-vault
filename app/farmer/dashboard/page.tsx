"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Sprout,
  Plus,
  Eye,
  MessageCircle,
  TrendingUp,
  Package,
  Edit,
  Trash2,
  Phone,
  Mail,
  Moon,
  Sun,
  LogOut,
  Users,
  Leaf,
} from "lucide-react"
import { useTheme } from "next-themes"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { storage } from "@/lib/storage"
import type { Seed, User, Inquiry } from "@/lib/types"

const translations = {
  en: {
    dashboard: "Farmer Dashboard",
    welcome: "Welcome back",
    overview: "Overview",
    mySeeds: "My Seeds",
    inquiries: "Inquiries",
    profile: "Profile",
    addNewSeed: "Add New Seed",
    totalSeeds: "Total Seeds",
    totalViews: "Total Views",
    activeInquiries: "Active Inquiries",
    totalEarnings: "Total Earnings",
    recentInquiries: "Recent Inquiries",
    seedName: "Seed Name",
    buyer: "Buyer",
    message: "Message",
    contact: "Contact",
    reply: "Reply",
    edit: "Edit",
    delete: "Delete",
    viewDetails: "View Details",
    status: "Status",
    active: "Active",
    soldOut: "Sold Out",
    pending: "Pending",
    noSeeds: "No seeds added yet. Start by adding your first seed!",
    noInquiries: "No inquiries yet. Share your seeds to get more visibility!",
    logout: "Logout",
    confirmDelete: "Are you sure you want to delete this seed?",
  },
  ta: {
    dashboard: "விவசாயி டாஷ்போர்டு",
    welcome: "மீண்டும் வரவேற்கிறோம்",
    overview: "மேலோட்டம்",
    mySeeds: "என் விதைகள்",
    inquiries: "விசாரணைகள்",
    profile: "சுயவிவரம்",
    addNewSeed: "புதிய விதை சேர்க்கவும்",
    totalSeeds: "மொத்த விதைகள்",
    totalViews: "மொத்த பார்வைகள்",
    activeInquiries: "செயலில் உள்ள விசாரணைகள்",
    totalEarnings: "மொத்த வருமானம்",
    recentInquiries: "சமீபத்திய விசாரணைகள்",
    seedName: "விதை பெயர்",
    buyer: "வாங்குபவர்",
    message: "செய்தி",
    contact: "தொடர்பு",
    reply: "பதில்",
    edit: "திருத்து",
    delete: "நீக்கு",
    viewDetails: "விவரங்களைப் பார்க்கவும்",
    status: "நிலை",
    active: "செயலில்",
    soldOut: "விற்றுத் தீர்ந்தது",
    pending: "நிலுவையில்",
    noSeeds: "இன்னும் விதைகள் சேர்க்கப்படவில்லை. உங்கள் முதல் விதையைச் சேர்ப்பதன் மூலம் தொடங்குங்கள்!",
    noInquiries: "இன்னும் விசாரணைகள் இல்லை. அதிக தெரிவுநிலையைப் பெற உங்கள் விதைகளைப் பகிருங்கள்!",
    logout: "வெளியேறு",
    confirmDelete: "இந்த விதையை நீக்க விரும்புகிறீர்களா?",
  },
}

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell
} from 'recharts'

// Mock chart data (in real app, this would be computed from seed views/inquiries history)
const chartData = [
  { name: 'Mon', views: 40, inquiries: 2 },
  { name: 'Tue', views: 30, inquiries: 1 },
  { name: 'Wed', views: 65, inquiries: 4 },
  { name: 'Thu', views: 45, inquiries: 3 },
  { name: 'Fri', views: 90, inquiries: 7 },
  { name: 'Sat', views: 120, inquiries: 12 },
  { name: 'Sun', views: 80, inquiries: 5 },
]

export default function FarmerDashboard() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [activeTab, setActiveTab] = useState("overview")
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [seeds, setSeeds] = useState<Seed[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [stats, setStats] = useState({
    totalSeeds: 0,
    totalViews: 0,
    activeInquiries: 0,
    totalEarnings: 0,
  })
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const t = translations[language]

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
        if (!user || user.userType !== "farmer") {
          router.push("/auth/login")
          return
        }

        setCurrentUser(user)

        const allSeeds = await storage.getSeeds()
        const farmerSeeds = allSeeds.filter((seed) => seed.farmerId === user.id)
        setSeeds(farmerSeeds)

        const allInquiries = await storage.getInquiries()
        const farmerInquiries = allInquiries.filter((inquiry) => inquiry.farmerId === user.id)
        setInquiries(farmerInquiries)

        const totalViews = farmerSeeds.reduce((sum, seed) => sum + seed.views, 0)
        const activeInquiries = farmerInquiries.filter((inquiry) => inquiry.status === "pending").length
        const totalEarnings = farmerSeeds.reduce((sum, seed) => sum + (seed.price * Number.parseInt(seed.quantity || "0")), 0)

        setStats({
          totalSeeds: farmerSeeds.length,
          totalViews,
          activeInquiries,
          totalEarnings,
        })
      } catch (error) {
        console.error("Error loading dashboard data:", error)
      }
    }

    loadDashboardData()
  }, [router, mounted])

  const handleLogout = () => {
    localStorage.removeItem("uzhavan_current_user")
    router.push("/")
  }

  const handleDeleteSeed = async (seedId: string) => {
    if (window.confirm(t.confirmDelete)) {
      await storage.deleteSeed(seedId)
      setSeeds((prev) => prev.filter((seed) => seed.id !== seedId))
    }
  }

  if (!mounted || !currentUser) return null

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-accent/5 rounded-full blur-[80px] -z-10" />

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
            <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button variant="outline" size="sm" className="rounded-full font-bold text-xs" onClick={() => setLanguage(language === "en" ? "ta" : "en")}>
              {language === "en" ? "தமிழ்" : "English"}
            </Button>
            <Button variant="ghost" className="rounded-full font-bold text-destructive hover:bg-destructive/10" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" /> {t.logout}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <Badge variant="outline" className="mb-4 rounded-full px-4 py-1 font-bold text-primary border-primary/20 bg-primary/5">
              {t.dashboard.toUpperCase()}
            </Badge>
            <h2 className="text-5xl font-black text-foreground tracking-tighter">
              {t.welcome}, <span className="text-primary italic">{currentUser.name.split(' ')[0]}!</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl">
              {language === "en"
                ? "Manage your genetic seed bank and track your impact on traditional farming."
                : "உங்கள் விதை வங்கியை நிர்வகிக்கவும் மற்றும் பாரம்பரிய விவசாயத்தில் உங்கள் தாக்கத்தைக் கண்காணிக்கவும்."}
            </p>
          </div>
          <Link href="/farmer/add-seed">
            <Button size="lg" className="rounded-2xl h-16 px-8 font-black tracking-widest shadow-xl shadow-primary/20">
              <Plus className="h-6 w-6 mr-2" /> {t.addNewSeed.toUpperCase()}
            </Button>
          </Link>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-12">
          <TabsList className="bg-muted/50 p-1.5 rounded-2xl w-full md:w-auto h-auto grid grid-cols-2 md:inline-flex border border-primary/5">
            <TabsTrigger value="overview" className="rounded-xl px-8 py-3 font-bold data-[state=active]:bg-background data-[state=active]:shadow-lg tracking-tight uppercase text-xs">
              <TrendingUp className="h-4 w-4 mr-2" /> {t.overview}
            </TabsTrigger>
            <TabsTrigger value="seeds" className="rounded-xl px-8 py-3 font-bold data-[state=active]:bg-background data-[state=active]:shadow-lg tracking-tight uppercase text-xs">
              <Package className="h-4 w-4 mr-2" /> {t.mySeeds}
            </TabsTrigger>
            <TabsTrigger value="inquiries" className="rounded-xl px-8 py-3 font-bold data-[state=active]:bg-background data-[state=active]:shadow-lg tracking-tight uppercase text-xs">
              <MessageCircle className="h-4 w-4 mr-2" /> {t.inquiries}
            </TabsTrigger>
            <TabsTrigger value="profile" className="rounded-xl px-8 py-3 font-bold data-[state=active]:bg-background data-[state=active]:shadow-lg tracking-tight uppercase text-xs">
              <Users className="h-4 w-4 mr-2" /> {t.profile}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-12">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card className="glass-card border-none rounded-[2.5rem]">
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">{t.totalSeeds}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-5xl font-black text-foreground italic tracking-tighter mb-1">{stats.totalSeeds}</div>
                  <p className="text-xs font-bold text-primary italic uppercase tracking-tight">Preserved Varieties</p>
                </CardContent>
              </Card>

              <Card className="glass-card border-none rounded-[2.5rem]">
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center mb-4">
                    <Eye className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">{t.totalViews}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-5xl font-black text-foreground italic tracking-tighter mb-1">{stats.totalViews}</div>
                  <p className="text-xs font-bold text-accent italic uppercase tracking-tight">Discovery Impressions</p>
                </CardContent>
              </Card>

              <Card className="glass-card border-none rounded-[2.5rem]">
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-4">
                    <MessageCircle className="h-6 w-6 text-blue-500" />
                  </div>
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">{t.activeInquiries}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-5xl font-black text-foreground italic tracking-tighter mb-1">{stats.activeInquiries}</div>
                  <p className="text-xs font-bold text-blue-500 italic uppercase tracking-tight">Open Conversations</p>
                </CardContent>
              </Card>

              <Card className="glass-card border-none rounded-[2.5rem] bg-premium-gradient">
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-4">
                    <TrendingUp className="h-6 w-6 text-emerald-500" />
                  </div>
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">{t.totalEarnings}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-black text-foreground italic tracking-tighter mb-1">₹{stats.totalEarnings.toLocaleString()}</div>
                  <p className="text-xs font-bold text-emerald-500 italic uppercase tracking-tight">Potential Impact</p>
                </CardContent>
              </Card>
            </div>

            {/* Analytics Section */}
            <div className="grid lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 glass-card border-none rounded-[3rem] p-8">
                <CardHeader className="px-0 pt-0 pb-8 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl font-black tracking-tighter uppercase italic">Awareness Trends</CardTitle>
                    <CardDescription className="text-sm font-bold text-muted-foreground">Seed discovery vs Contact requests</CardDescription>
                  </div>
                  <div className="flex items-center space-x-4 text-[10px] font-black uppercase tracking-widest">
                    <div className="flex items-center"><div className="w-3 h-3 bg-primary rounded-full mr-2" /> Views</div>
                    <div className="flex items-center"><div className="w-3 h-3 bg-accent rounded-full mr-2" /> Inquiries</div>
                  </div>
                </CardHeader>
                <CardContent className="h-[350px] p-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'currentColor', opacity: 0.4, fontSize: 10, fontWeight: 900 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'currentColor', opacity: 0.4, fontSize: 10, fontWeight: 900 }}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--background))', border: 'none', borderRadius: '1rem', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}
                        itemStyle={{ fontWeight: 900, fontSize: '12px' }}
                      />
                      <Area type="monotone" dataKey="views" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorViews)" />
                      <Area type="monotone" dataKey="inquiries" stroke="#f59e0b" strokeWidth={4} fill="transparent" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="glass-card border-none rounded-[3rem] p-8 flex flex-col">
                <CardHeader className="px-0 pt-0 pb-8">
                  <CardTitle className="text-2xl font-black tracking-tighter uppercase italic text-primary">Inquiry Performance</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="flex-1 min-h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={seeds.slice(0, 4)}>
                        <Bar dataKey="views" radius={[8, 8, 8, 8]}>
                          {seeds.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#10b981' : '#f59e0b'} fillOpacity={0.8} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-8 space-y-4">
                    <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-muted-foreground border-b border-primary/5 pb-2">
                      <span>Top Variety</span>
                      <span className="text-foreground italic">{seeds[0]?.name[language] || "N/A"}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-muted-foreground border-b border-primary/5 pb-2">
                      <span>Response Rate</span>
                      <span className="text-emerald-500 italic">92%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="seeds" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold dark:text-white">{t.mySeeds}</h3>
              <Button asChild>
                <Link href="/farmer/add-seed">
                  <Plus className="h-4 w-4 mr-2" />
                  {t.addNewSeed}
                </Link>
              </Button>
            </div>

            {seeds.length === 0 ? (
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="text-center py-12">
                  <Sprout className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">{t.noSeeds}</p>
                  <Button asChild>
                    <Link href="/farmer/add-seed">
                      <Plus className="h-4 w-4 mr-2" />
                      {t.addNewSeed}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {seeds.map((seed) => (
                  <Card key={seed.id} className="dark:bg-gray-800 dark:border-gray-700">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-24 h-16 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden">
                          {seed.image ? (
                            <img
                              src={seed.image || "/placeholder.svg"}
                              alt={seed.name[language]}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Sprout className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-lg font-semibold dark:text-white">{seed.name[language]}</h4>
                              <p className="text-gray-600 dark:text-gray-400">{seed.category[language]}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span>₹{seed.price}/kg</span>
                                <span>{seed.quantity}</span>
                                <span className="flex items-center">
                                  <Eye className="h-4 w-4 mr-1" />
                                  {seed.views}
                                </span>
                                <span className="flex items-center">
                                  <MessageCircle className="h-4 w-4 mr-1" />
                                  {seed.inquiries}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge
                                variant={seed.status === "active" ? "default" : "secondary"}
                                className="dark:bg-gray-700"
                              >
                                {seed.status === "active"
                                  ? t.active
                                  : seed.status === "soldOut"
                                    ? t.soldOut
                                    : t.pending}
                              </Badge>
                              <Button size="sm" variant="outline">
                                <Edit className="h-4 w-4 mr-1" />
                                {t.edit}
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDeleteSeed(seed.id)}>
                                <Trash2 className="h-4 w-4 mr-1" />
                                {t.delete}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="inquiries">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white">{t.inquiries}</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  {language === "en"
                    ? "Manage inquiries from potential buyers"
                    : "சாத்தியமான வாங்குபவர்களிடமிருந்து விசாரணைகளை நிர்வகிக்கவும்"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {inquiries.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">{t.noInquiries}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inquiry) => (
                      <div key={inquiry.id} className="p-4 border dark:border-gray-600 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-semibold dark:text-white">{inquiry.seedName[language]}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                              {language === "en" ? "From:" : "அனுப்பியவர்:"} {inquiry.buyerName}
                            </p>
                            <p className="text-sm mb-3 dark:text-gray-300">{inquiry.message[language]}</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                              <span className="flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {inquiry.buyerPhone}
                              </span>
                              <span className="flex items-center">
                                <Mail className="h-3 w-3 mr-1" />
                                {inquiry.buyerEmail}
                              </span>
                              <span>{new Date(inquiry.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline">
                              {t.contact}
                            </Button>
                            <Button size="sm">{t.reply}</Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="dark:text-white">{t.profile}</CardTitle>
                <CardDescription className="dark:text-gray-300">
                  {language === "en"
                    ? "Manage your farmer profile information"
                    : "உங்கள் விவசாயி சுயவிவர தகவலை நிர்வகிக்கவும்"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium dark:text-gray-200">
                        {language === "en" ? "Name" : "பெயர்"}
                      </label>
                      <p className="text-lg dark:text-white">{currentUser.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium dark:text-gray-200">
                        {language === "en" ? "Location" : "இடம்"}
                      </label>
                      <p className="text-lg dark:text-white">
                        {currentUser.location}, {currentUser.district}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium dark:text-gray-200">
                        {language === "en" ? "Phone" : "தொலைபேசி"}
                      </label>
                      <p className="text-lg dark:text-white">{currentUser.phone}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium dark:text-gray-200">
                        {language === "en" ? "Email" : "மின்னஞ்சல்"}
                      </label>
                      <p className="text-lg dark:text-white">{currentUser.email}</p>
                    </div>
                    {currentUser.farmSize && (
                      <div>
                        <label className="text-sm font-medium dark:text-gray-200">
                          {language === "en" ? "Farm Size" : "பண்ணை அளவு"}
                        </label>
                        <p className="text-lg dark:text-white">{currentUser.farmSize} acres</p>
                      </div>
                    )}
                    {currentUser.experience && (
                      <div>
                        <label className="text-sm font-medium dark:text-gray-200">
                          {language === "en" ? "Experience" : "அனுபவம்"}
                        </label>
                        <p className="text-lg dark:text-white">{currentUser.experience} years</p>
                      </div>
                    )}
                  </div>
                  {currentUser.specialization && (
                    <div>
                      <label className="text-sm font-medium dark:text-gray-200">
                        {language === "en" ? "Specialization" : "சிறப்பு"}
                      </label>
                      <p className="text-lg dark:text-white">{currentUser.specialization}</p>
                    </div>
                  )}
                  <Button className="mt-4">{language === "en" ? "Edit Profile" : "சுயவிவரத்தைத் திருத்தவும்"}</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
