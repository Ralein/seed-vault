"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Sprout, Users } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as storage from "@/lib/storage"

const translations = {
  en: {
    title: "Register with Uzhavan",
    subtitle: "Create your account",
    farmer: "Farmer",
    buyer: "Buyer",
    name: "Full Name",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    phone: "Phone Number",
    location: "Location",
    district: "District",
    register: "Register",
    login: "Login",
    haveAccount: "Already have an account?",
    namePlaceholder: "Enter your full name",
    emailPlaceholder: "Enter your email",
    passwordPlaceholder: "Enter your password",
    confirmPasswordPlaceholder: "Confirm your password",
    phonePlaceholder: "Enter your phone number",
    locationPlaceholder: "Enter your location",
    selectDistrict: "Select your district",
    farmSize: "Farm Size (acres)",
    farmSizePlaceholder: "Enter farm size",
    experience: "Farming Experience (years)",
    experiencePlaceholder: "Years of experience",
    specialization: "Specialization",
    specializationPlaceholder: "e.g., Organic farming, Traditional seeds",
    passwordMismatch: "Passwords do not match",
    emailExists: "Email already exists",
    registrationSuccess: "Registration successful!",
    registrationError: "Registration failed. Please try again.",
  },
  ta: {
    title: "உழவனில் பதிவு செய்யுங்கள்",
    subtitle: "உங்கள் கணக்கை உருவாக்கவும்",
    farmer: "விவசாயி",
    buyer: "வாங்குபவர்",
    name: "முழு பெயர்",
    email: "மின்னஞ்சல்",
    password: "கடவுச்சொல்",
    confirmPassword: "கடவுச்சொல்லை உறுதிப்படுத்தவும்",
    phone: "தொலைபேசி எண்",
    location: "இடம்",
    district: "மாவட்டம்",
    register: "பதிவு செய்ய",
    login: "உள்நுழைய",
    haveAccount: "ஏற்கனவே கணக்கு உள்ளதா?",
    namePlaceholder: "உங்கள் முழு பெயரை உள்ளிடவும்",
    emailPlaceholder: "உங்கள் மின்னஞ்சலை உள்ளிடவும்",
    passwordPlaceholder: "உங்கள் கடவுச்சொல்லை உள்ளிடவும்",
    confirmPasswordPlaceholder: "உங்கள் கடவுச்சொல்லை உறுதிப்படுத்தவும்",
    phonePlaceholder: "உங்கள் தொலைபேசி எண்ணை உள்ளிடவும்",
    locationPlaceholder: "உங்கள் இடத்தை உள்ளிடவும்",
    selectDistrict: "உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்",
    farmSize: "பண்ணை அளவு (ஏக்கர்)",
    farmSizePlaceholder: "பண்ணை அளவை உள்ளிடவும்",
    experience: "விவசாய அனுபவம் (ஆண்டுகள்)",
    experiencePlaceholder: "அனுபவ ஆண்டுகள்",
    specialization: "சிறப்பு",
    specializationPlaceholder: "எ.கா., இயற்கை விவசாயம், பாரம்பரிய விதைகள்",
    passwordMismatch: "கடவுச்சொற்கள் பொருந்தவில்லை",
    emailExists: "மின்னஞ்சல் ஏற்கனவே உள்ளது",
    registrationSuccess: "பதிவு வெற்றிகரமாக!",
    registrationError: "பதிவு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.",
  },
}

const districts = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Salem",
  "Tirunelveli",
  "Thanjavur",
  "Vellore",
  "Erode",
  "Dindigul",
  "Thoothukudi",
  "Kanchipuram",
]

export default function RegisterPage() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [userType, setUserType] = useState<"farmer" | "buyer">("farmer")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    location: "",
    district: "",
    farmSize: "",
    experience: "",
    specialization: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const t = translations[language]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      // Validation
      if (formData.password !== formData.confirmPassword) {
        setError(t.passwordMismatch)
        setIsLoading(false)
        return
      }

      // Check if email already exists
      const users = await storage.getUsers()
      const emailExists = users.some((user) => user.email === formData.email)
      if (emailExists) {
        setError(t.emailExists)
        setIsLoading(false)
        return
      }

      // Create new user
      const newUser = await storage.addUser({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        userType,
        district: formData.district,
        location: formData.location,
        farmSize: formData.farmSize || undefined,
        experience: formData.experience || undefined,
        specialization: formData.specialization || undefined,
      })

      // Auto login
      localStorage.setItem("uzhavan_current_user", newUser.id)
      setSuccess(t.registrationSuccess)

      setTimeout(() => {
        router.push(userType === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard")
      }, 1000)
    } catch (err) {
      console.error("Registration error:", err)
      setError(t.registrationError)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px] -z-10" />

      <div className="w-full max-w-2xl relative z-10">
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

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Common Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="name" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                    {t.name}
                  </Label>
                  <Input
                    id="name"
                    placeholder={t.namePlaceholder}
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="phone" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                    {t.phone}
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder={t.phonePlaceholder}
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="email" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                  {t.email}
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t.emailPlaceholder}
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="password" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                    {t.password}
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder={t.passwordPlaceholder}
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="confirmPassword" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                    {t.confirmPassword}
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder={t.confirmPasswordPlaceholder}
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                    className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="district" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                    {t.district}
                  </Label>
                  <Select value={formData.district} onValueChange={(value) => handleInputChange("district", value)}>
                    <SelectTrigger className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 transition-all px-6">
                      <SelectValue placeholder={t.selectDistrict} />
                    </SelectTrigger>
                    <SelectContent className="glass-card border-white/10 text-white">
                      {districts.map((district) => (
                        <SelectItem key={district} value={district} className="text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-colors">
                          {district}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="location" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                    {t.location}
                  </Label>
                  <Input
                    id="location"
                    placeholder={t.locationPlaceholder}
                    value={formData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Farmer-specific fields */}
              {userType === "farmer" && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label htmlFor="farmSize" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                        {t.farmSize}
                      </Label>
                      <Input
                        id="farmSize"
                        type="number"
                        placeholder={t.farmSizePlaceholder}
                        value={formData.farmSize}
                        onChange={(e) => handleInputChange("farmSize", e.target.value)}
                        className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="experience" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                        {t.experience}
                      </Label>
                      <Input
                        id="experience"
                        type="number"
                        placeholder={t.experiencePlaceholder}
                        value={formData.experience}
                        onChange={(e) => handleInputChange("experience", e.target.value)}
                        className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="specialization" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                      {t.specialization}
                    </Label>
                    <Input
                      id="specialization"
                      placeholder={t.specializationPlaceholder}
                      value={formData.specialization}
                      onChange={(e) => handleInputChange("specialization", e.target.value)}
                      className="h-14 bg-white/5 border-white/10 text-white rounded-2xl focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-gray-600 text-sm font-medium pl-6 transition-all"
                    />
                  </div>
                </>
              )}

              <Button
                type="submit"
                className="w-full h-16 rounded-[2rem] font-black text-xs tracking-[0.3em] bg-emerald-600 text-black hover:bg-emerald-500 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-emerald-500/20 mt-4 uppercase italic"
                disabled={isLoading}
              >
                {isLoading ? "AUTHENTICATING..." : t.register}
              </Button>
            </form>

            <div className="mt-10 text-center">
              <Link href="/auth/login" className="text-emerald-500 font-black text-[10px] uppercase tracking-[0.2em] hover:text-emerald-400 transition-colors flex items-center justify-center space-x-4 group">
                <span className="text-gray-500">{t.haveAccount}</span>
                <span className="underline decoration-2 underline-offset-8 group-hover:decoration-emerald-400">{t.login}</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
