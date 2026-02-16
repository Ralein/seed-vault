"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Sprout, Users } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as storage from "@/lib/storage"

const translations = {
  en: {
    title: "Login to Uzhavan",
    subtitle: "Access your account",
    farmer: "Farmer",
    buyer: "Buyer",
    email: "Email",
    password: "Password",
    login: "Login",
    register: "Register",
    noAccount: "Don't have an account?",
    forgotPassword: "Forgot Password?",
    emailPlaceholder: "Enter your email",
    passwordPlaceholder: "Enter your password",
    loginError: "Invalid email or password",
    loginSuccess: "Login successful!",
  },
  ta: {
    title: "உழவனில் உள்நுழையவும்",
    subtitle: "உங்கள் கணக்கை அணுகவும்",
    farmer: "விவசாயி",
    buyer: "வாங்குபவர்",
    email: "மின்னஞ்சல்",
    password: "கடவுச்சொல்",
    login: "உள்நுழைய",
    register: "பதிவு செய்ய",
    noAccount: "கணக்கு இல்லையா?",
    forgotPassword: "கடவுச்சொல் மறந்துவிட்டதா?",
    emailPlaceholder: "உங்கள் மின்னஞ்சலை உள்ளிடவும்",
    passwordPlaceholder: "உங்கள் கடவுச்சொல்லை உள்ளிடவும்",
    loginError: "தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்",
    loginSuccess: "உள்நுழைவு வெற்றிகரமாக!",
  },
}

export default function LoginPage() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [userType, setUserType] = useState<"farmer" | "buyer">("farmer")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const t = translations[language]

  useEffect(() => {
    const checkUser = async () => {
      const userId = localStorage.getItem("uzhavan_current_user")
      if (userId) {
        const user = await storage.getUserById(userId)
        if (user) {
          router.push(user.userType === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard")
        }
      }
    }
    checkUser()
  }, [router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const users = await storage.getUsers()
      const user = users.find((u) => u.email === email && u.userType === userType)

      if (user) {
        // In a real app, you'd verify the password hash
        // For demo purposes, we'll accept any password
        localStorage.setItem("uzhavan_current_user", user.id)
        setSuccess(t.loginSuccess)

        setTimeout(() => {
          router.push(userType === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard")
        }, 1000)
      } else {
        setError(t.loginError)
      }
    } catch (err) {
      setError(t.loginError)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px] -z-10" />

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center space-x-3 mb-8 group">
            <div className="bg-emerald-500/20 p-3 rounded-2xl group-hover:scale-110 transition-transform border border-emerald-500/20">
              <Sprout className="h-10 w-10 text-emerald-400" />
            </div>
            <span className="text-4xl font-black tracking-tighter text-white italic underline decoration-emerald-500/50 decoration-4 underline-offset-8">SEEDVAULT</span>
          </Link>
          <h1 className="text-5xl font-black text-white mb-3 tracking-tighter italic uppercase underline decoration-emerald-500/20 decoration-8 underline-offset-[-2px]">{t.title}</h1>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] ml-1">{t.subtitle}</p>

          <div className="flex items-center justify-center space-x-2 mt-10">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "ta" : "en")}
              className="rounded-xl border-white/5 bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 text-white font-black text-[10px] uppercase tracking-widest h-10 px-6 transition-all"
            >
              {language === "en" ? "தமிழ்" : "English"}
            </Button>
          </div>
        </div>

        <Card className="glass-card border-none shadow-2xl">
          <CardHeader className="pb-0 pt-8 px-8 text-white">
            <Tabs value={userType} onValueChange={(value) => setUserType(value as "farmer" | "buyer")}>
              <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1.5 rounded-2xl border border-white/5 h-14">
                <TabsTrigger
                  value="farmer"
                  className="flex items-center justify-center space-x-3 rounded-xl data-[state=active]:bg-emerald-600 data-[state=active]:text-black transition-all font-black text-[10px] uppercase tracking-[0.2em]"
                >
                  <Sprout className="h-4 w-4" />
                  <span>{t.farmer}</span>
                </TabsTrigger>
                <TabsTrigger
                  value="buyer"
                  className="flex items-center justify-center space-x-3 rounded-xl data-[state=active]:bg-emerald-600 data-[state=active]:text-black transition-all font-black text-[10px] uppercase tracking-[0.2em]"
                >
                  <Users className="h-4 w-4" />
                  <span>{t.buyer}</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent className="pt-6">
            {error && (
              <Alert className="mb-6 border-red-500/50 bg-red-500/10 backdrop-blur-md">
                <AlertDescription className="text-red-400 font-medium">{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-6 border-green-500/50 bg-green-500/10 backdrop-blur-md">
                <AlertDescription className="text-green-400 font-medium">{success}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-8">
              <div className="space-y-3">
                <Label htmlFor="email" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                  {t.email}
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                  required
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                    {t.password}
                  </Label>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder={t.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full h-16 rounded-[2rem] font-black text-xs tracking-[0.3em] bg-emerald-600 text-black hover:bg-emerald-500 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-emerald-500/20 mt-4 uppercase italic"
                disabled={isLoading}
              >
                {isLoading ? "AUTHENTICATING..." : t.login}
              </Button>
            </form>

            <div className="mt-10 text-center">
              <Link href="/auth/register" className="text-emerald-500 font-black text-[10px] uppercase tracking-[0.2em] hover:text-emerald-400 transition-colors flex items-center justify-center space-x-4 group">
                <span className="text-gray-500">{t.noAccount}</span>
                <span className="underline decoration-2 underline-offset-8 group-hover:decoration-emerald-400">{t.register}</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

  )
}
