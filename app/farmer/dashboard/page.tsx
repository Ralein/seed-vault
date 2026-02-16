"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import * as storage from "@/lib/storage"
import type { Seed, User, Inquiry, Order } from "@/lib/types"
import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { FarmerOverview } from "@/components/dashboard/FarmerOverview"
import { FieldLog } from "@/components/dashboard/FieldLog"
import { SeedInventory } from "@/components/dashboard/SeedInventory"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LayoutGrid, ClipboardList, Package, Bug, MessageCircle, ShoppingBag } from "lucide-react"
import { i18n } from "@/lib/i18n"

export default function FarmerDashboard() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [activeTab, setActiveTab] = useState("overview")
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [seeds, setSeeds] = useState<Seed[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [stats, setStats] = useState({
    totalSeeds: 0,
    totalViews: 0,
    activeInquiries: 0,
    totalEarnings: 0,
  })
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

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

        const farmerOrders = await storage.getOrdersByFarmerId(user.id)
        setOrders(farmerOrders)

        setStats({
          totalSeeds: farmerSeeds.length,
          totalViews: farmerSeeds.reduce((sum, seed) => sum + seed.views, 0),
          activeInquiries: farmerInquiries.filter((inquiry) => inquiry.status === "pending").length,
          totalEarnings: farmerOrders.reduce((sum, order) => sum + order.totalAmount, 0),
        })
      } catch (error) {
        console.error("Error loading dashboard data:", error)
      }
    }

    loadDashboardData()
  }, [router, mounted])

  const handleDeleteSeed = async (seedId: string) => {
    if (window.confirm("Delete this variety?")) {
      await storage.deleteSeed(seedId)
      setSeeds((prev) => prev.filter((seed) => seed.id !== seedId))
    }
  }

  const t = i18n[language]

  if (!mounted || !currentUser) return null

  const chartData = [
    { name: 'Mon', views: 40, inquiries: 2 },
    { name: 'Tue', views: 30, inquiries: 1 },
    { name: 'Wed', views: 65, inquiries: 4 },
    { name: 'Thu', views: 45, inquiries: 3 },
    { name: 'Fri', views: 90, inquiries: 7 },
    { name: 'Sat', views: 120, inquiries: 12 },
    { name: 'Sun', views: 80, inquiries: 5 },
  ]

  return (
    <div className="min-h-screen bg-black text-white font-sans antialiased">
      <DashboardHeader
        titleKey="production_suite"
        userName={currentUser.name}
        language={language}
        onToggleLanguage={() => setLanguage(l => l === "en" ? "ta" : "en")}
      />

      <main className="container mx-auto px-6 py-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <TabsList className="bg-transparent h-auto p-0 space-x-8">
              <TabTrigger value="overview" icon={<LayoutGrid className="h-4 w-4" />} label={t.overview} />
              <TabTrigger value="health" icon={<Bug className="h-4 w-4" />} label={t.crop_health} />
              <TabTrigger value="logbook" icon={<ClipboardList className="h-4 w-4" />} label={t.field_logbook} />
              <TabTrigger value="inventory" icon={<Package className="h-4 w-4" />} label={t.inventory} />
              <TabTrigger value="orders" icon={<ShoppingBag className="h-4 w-4" />} label={t.received_orders} />
              <TabTrigger value="inquiries" icon={<MessageCircle className="h-4 w-4" />} label={t.inquiries} />
            </TabsList>
          </div>

          <TabsContent value="overview" className="outline-none">
            <FarmerOverview stats={stats} chartData={chartData} />
          </TabsContent>

          <TabsContent value="health" className="outline-none">
            <div className="glass-card rounded-[2rem] p-12 text-center border border-white/5 italic font-medium text-gray-400">
              {language === "en" ? "Crop Health Scanning Module Integrated. Redirecting to Industrial Scanner..." : "பயிர் ஆரோக்கிய ஸ்கேனிங் தொகுதி ஒருங்கிணைக்கப்பட்டது. தொழில்துறை ஸ்கேனருக்குத் திசைதிருப்பப்படுகிறது..."}
              <br />
              <button
                onClick={() => router.push('/scan')}
                className="mt-6 bg-emerald-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20"
              >
                {t.start_scanning}
              </button>
            </div>
          </TabsContent>

          <TabsContent value="logbook" className="outline-none">
            <FieldLog userId={currentUser.id} />
          </TabsContent>

          <TabsContent value="inventory" className="outline-none">
            <SeedInventory
              seeds={seeds}
              language={language}
              onDelete={handleDeleteSeed}
            />
          </TabsContent>

          <TabsContent value="orders" className="outline-none">
            <div className="glass-card rounded-[2rem] p-8">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500 mb-8">{t.received_orders}</h3>
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="h-12 w-12 text-white/5 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium italic">{t.no_orders}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-6 bg-white/5 rounded-2xl border border-white/5 hover:border-emerald-500/50 transition-all">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500/50 mb-1">{t.order_id}: {order.id.slice(0, 8)}</p>
                        <p className="font-bold text-white">{order.buyerName}</p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black">{new Date(order.date).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-emerald-400 text-lg">₹{order.totalAmount}</p>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${order.status === "pending" ? "bg-amber-500/10 text-amber-500" :
                          order.status === "delivered" ? "bg-emerald-500/10 text-emerald-500" :
                            "bg-white/10 text-white"
                          }`}>
                          {t[`status_${order.status}`] || order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="inquiries" className="outline-none">
            <div className="glass-card rounded-[2rem] p-24 text-center border border-white/5">
              <MessageCircle className="h-12 w-12 text-white/5 mx-auto mb-4" />
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                {language === "en" ? "Inquiry manager coming soon" : "விசாரணை மேலாளர் விரைவில் வரவுள்ளார்"}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

function TabTrigger({ value, icon, label }: { value: string, icon: React.ReactNode, label: string }) {
  return (
    <TabsTrigger
      value={value}
      className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-emerald-400 data-[state=active]:border-b-2 data-[state=active]:border-emerald-400 rounded-none px-0 py-4 font-black text-[10px] uppercase tracking-[0.2em] text-gray-500 flex items-center gap-2 transition-all hover:text-white"
    >
      {icon} {label}
    </TabsTrigger>
  )
}
