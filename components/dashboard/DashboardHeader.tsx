"use client"

import { Leaf, LogOut, Globe, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

import { i18n } from "@/lib/i18n"

interface DashboardHeaderProps {
    titleKey: keyof typeof i18n.en
    userName: string
    language: "en" | "ta"
    onToggleLanguage: () => void
}

export function DashboardHeader({ titleKey, userName, language, onToggleLanguage }: DashboardHeaderProps) {
    const router = useRouter()
    const t = i18n[language]

    const handleLogout = () => {
        localStorage.removeItem("uzhavan_current_user")
        router.push("/")
    }

    return (
        <header className="sticky top-0 z-50 glass h-16">
            <div className="container mx-auto px-6 h-full flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Link href="/" className="flex items-center space-x-3 group">
                        <div className="bg-emerald-500/20 p-2 rounded-xl group-hover:scale-110 transition-transform border border-emerald-500/20">
                            <Leaf className="h-5 w-5 text-emerald-400" />
                        </div>
                        <span className="text-xl font-black tracking-tighter text-white italic uppercase underline decoration-emerald-500/50 decoration-2 underline-offset-4">SEEDVAULT</span>
                    </Link>
                    <div className="h-4 w-[1px] bg-white/10 mx-2" />
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] ml-2">{t[titleKey]}</span>
                </div>

                <div className="flex items-center space-x-6">
                    <Link href="/cart">
                        <Button variant="ghost" size="icon" className="text-gray-500 hover:text-emerald-400 hover:bg-white/5 rounded-2xl transition-all">
                            <ShoppingCart className="h-5 w-5" />
                        </Button>
                    </Link>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-[10px] font-black text-gray-500 hover:text-white uppercase tracking-widest bg-white/5 px-6 h-10 rounded-xl border border-white/5 transition-all"
                        onClick={onToggleLanguage}
                    >
                        <Globe className="h-3 w-3 mr-2" />
                        {language === "en" ? "தமிழ்" : "English"}
                    </Button>

                    <div className="flex items-center space-x-4 pl-6 border-l border-white/10">
                        <div className="text-right">
                            <p className="text-xs font-black text-white italic uppercase tracking-wider">{userName}</p>
                            <p className="text-[8px] text-emerald-500/50 font-black uppercase tracking-[0.3em] mt-0.5">Verified Access</p>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-all"
                            onClick={handleLogout}
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    )
}
