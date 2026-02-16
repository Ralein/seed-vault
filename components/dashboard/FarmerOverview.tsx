"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Eye, MessageCircle, TrendingUp, ShieldCheck } from "lucide-react"
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

interface FarmerOverviewProps {
    stats: {
        totalSeeds: number
        totalViews: number
        activeInquiries: number
        totalEarnings: number
    }
    chartData: any[]
}

export function FarmerOverview({ stats, chartData }: FarmerOverviewProps) {
    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={<Package className="h-5 w-5 text-emerald-400" />}
                    label="Preserved Varieties"
                    value={stats.totalSeeds}
                    subValue="Genetic stock active"
                />
                <StatCard
                    icon={<Eye className="h-5 w-5 text-emerald-400" />}
                    label="Market Views"
                    value={stats.totalViews}
                    subValue="Farmer discovery"
                />
                <StatCard
                    icon={<MessageCircle className="h-5 w-5 text-emerald-400" />}
                    label="Active Inquiries"
                    value={stats.activeInquiries}
                    subValue="Buyer consultations"
                />
                <StatCard
                    icon={<ShieldCheck className="h-5 w-5 text-emerald-400" />}
                    label="Harvest Safety"
                    value="100%"
                    subValue="Verified intervals"
                />
            </div>

            {/* Chart Section */}
            <Card className="glass-card shadow-sm rounded-[2rem] p-8 border-white/5">
                <CardHeader className="px-0 pt-0 pb-8 flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-xl font-black italic uppercase tracking-tight text-white">Market Interest Trends</CardTitle>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mt-2">Discovery vs Engagement</p>
                    </div>
                    <div className="flex items-center space-x-6 text-[10px] font-black uppercase tracking-[0.2em]">
                        <div className="flex items-center text-emerald-400"><div className="w-2 h-2 bg-emerald-400 rounded-full mr-2" /> Views</div>
                        <div className="flex items-center text-orange-400"><div className="w-2 h-2 bg-orange-400 rounded-full mr-2" /> Inquiries</div>
                    </div>
                </CardHeader>
                <CardContent className="h-[300px] p-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#059669" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#4b5563', fontSize: 10, fontWeight: 900 }}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#4b5563', fontSize: 10, fontWeight: 900 }}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', backdropFilter: 'blur(10px)' }}
                                itemStyle={{ fontWeight: 900, fontSize: '10px', textTransform: 'uppercase' }}
                            />
                            <Area type="monotone" dataKey="views" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                            <Area type="monotone" dataKey="inquiries" stroke="#fb923c" strokeWidth={3} fill="transparent" />
                        </AreaChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    )
}

function StatCard({ icon, label, value, subValue }: { icon: React.ReactNode, label: string, value: string | number, subValue: string }) {
    return (
        <Card className="glass-card shadow-sm rounded-2xl border-white/5 group hover:border-emerald-500/50 transition-all">
            <CardHeader className="pb-2 space-y-0">
                <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{label}</p>
                    <div className="p-2 bg-white/5 rounded-xl group-hover:bg-emerald-500/10 transition-colors uppercase">{icon}</div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-black tracking-tighter text-white mb-2 italic">{value}</div>
                <p className="text-[10px] font-black text-emerald-500/50 uppercase tracking-widest">{subValue}</p>
            </CardContent>
        </Card>
    )
}
