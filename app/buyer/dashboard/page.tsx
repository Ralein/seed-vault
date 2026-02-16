"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import * as storage from "@/lib/storage"
import type { Seed, User, Order } from "@/lib/types"
import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { BuyerMarketplace } from "@/components/dashboard/BuyerMarketplace"
import { TrustPortal } from "@/components/dashboard/TrustPortal"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, ShoppingBag, ShieldCheck, User as UserIcon, Bug } from "lucide-react"

import { i18n } from "@/lib/i18n"

export default function BuyerDashboard() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [activeTab, setActiveTab] = useState("browse")
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [seeds, setSeeds] = useState<Seed[]>([])
  const [orders, setOrders] = useState<Order[]>([])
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
        if (!user || user.userType !== "buyer") {
          router.push("/auth/login")
          return
        }
        setCurrentUser(user)

        const [allSeeds, allOrders] = await Promise.all([
          storage.getSeeds(),
          storage.getOrders()
        ])

        setSeeds(allSeeds)
        setOrders(allOrders.filter(o => o.buyerId === userId))
      } catch (error) {
        console.error("Error loading buyer dashboard data:", error)
      }
    }

    loadDashboardData()
  }, [router, mounted])

  const t = i18n[language]

  if (!mounted || !currentUser) return null

  return (
    <div className="min-h-screen bg-black text-white font-sans antialiased">
      <DashboardHeader
        titleKey="procurement_vault"
        userName={currentUser.name}
        language={language}
        onToggleLanguage={() => setLanguage(l => l === "en" ? "ta" : "en")}
      />

      <main className="container mx-auto px-6 py-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <TabsList className="bg-transparent h-auto p-0 space-x-8">
              <TabTrigger value="browse" icon={<Search className="h-4 w-4" />} label={t.marketplace} />
              <TabTrigger value="quality" icon={<Bug className="h-4 w-4" />} label={t.quality_scan} />
              <TabTrigger value="trust" icon={<ShieldCheck className="h-4 w-4" />} label={t.trust_portal} />
              <TabTrigger value="orders" icon={<ShoppingBag className="h-4 w-4" />} label={t.acquisitions} />
              <TabTrigger value="profile" icon={<UserIcon className="h-4 w-4" />} label={t.profile} />
            </TabsList>
          </div>

          <TabsContent value="browse" className="outline-none">
            <BuyerMarketplace seeds={seeds} language={language} />
          </TabsContent>

          <TabsContent value="quality" className="outline-none">
            <div className="glass-card rounded-[2rem] p-12 text-center border border-white/5 italic font-medium text-gray-400">
              {language === "en" ? "Industrial Quality Scanning for Buyers." : "வாங்குபவர்களுக்கான தொழில்துறை தர ஸ்கேனிங்."}
              <br />
              <button
                onClick={() => router.push('/scan')}
                className="mt-6 bg-emerald-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20"
              >
                {t.start_scanning}
              </button>
            </div>
          </TabsContent>

          <TabsContent value="trust" className="outline-none">
            <TrustPortal orders={orders} />
          </TabsContent>

          <TabsContent value="orders" className="outline-none">
            <div className="glass-card rounded-[2rem] p-8 border border-white/5">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500 mb-8">{t.purchase_history}</h3>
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
                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <p key={idx} className="font-bold text-white">{item.seedName[language]}</p>
                          ))}
                        </div>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">{new Date(order.date).toLocaleDateString()}</p>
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

          <TabsContent value="profile" className="outline-none">
            <div className="glass-card rounded-[2rem] p-12 text-center border border-white/5">
              <p className="text-sm font-black text-white mb-2 uppercase tracking-widest italic">{currentUser.name}</p>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em]">{currentUser.email}</p>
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
