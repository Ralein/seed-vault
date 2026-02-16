"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Sprout, Upload, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as storage from "@/lib/storage"
import type { User } from "@/lib/types"

import { i18n } from "@/lib/i18n"

interface FormData {
  seedNameEn: string
  seedNameTa: string
  category: string
  varietyEn: string
  varietyTa: string
  descriptionEn: string
  descriptionTa: string
  price: string
  quantity: string
  minimumOrder: string
  district: string
  village: string
  phone: string
  whatsapp: string
  email: string
  organic: boolean
  traditional: boolean
  nonGmo: boolean
  pesticideFree: boolean
}

type FormErrors = Partial<Record<keyof FormData, string>>

const categories = [
  { en: "Paddy", ta: "நெல்" },
  { en: "Millet", ta: "சிறுதானியம்" },
  { en: "Pulses", ta: "பருப்பு வகைகள்" },
  { en: "Vegetables", ta: "காயறிகள்" },
  { en: "Spices", ta: "மசாலா பொருட்கள்" },
  { en: "Oil Seeds", ta: "எண்ணெய் விதைகள்" },
]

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

export default function AddSeedPage() {
  const [language, setLanguage] = useState<"en" | "ta">("en")
  const [formData, setFormData] = useState<FormData>({
    seedNameEn: "",
    seedNameTa: "",
    category: "",
    varietyEn: "",
    varietyTa: "",
    descriptionEn: "",
    descriptionTa: "",
    price: "",
    quantity: "",
    minimumOrder: "",
    district: "",
    village: "",
    phone: "",
    whatsapp: "",
    email: "",
    organic: false,
    traditional: false,
    nonGmo: false,
    pesticideFree: false,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const router = useRouter()

  const t = i18n[language]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form
    const validationErrors: FormErrors = {}
    if (!formData.seedNameEn) validationErrors.seedNameEn = "Seed Name (English) is required"
    if (!formData.seedNameTa) validationErrors.seedNameTa = "Seed Name (Tamil) is required"
    if (!formData.category) validationErrors.category = "Category is required"
    if (!formData.price) validationErrors.price = "Price is required"
    if (!formData.quantity) validationErrors.quantity = "Quantity is required"
    if (!formData.district) validationErrors.district = "District is required"
    if (!formData.phone) validationErrors.phone = "Phone is required"
    if (!formData.email) validationErrors.email = "Email is required"

    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    const userId = localStorage.getItem("uzhavan_current_user")
    if (!userId) {
      router.push("/auth/login")
      return
    }

    try {
      const user = await storage.getUserById(userId)
      if (!user) {
        router.push("/auth/login")
        return
      }

      await storage.addSeed({
        name: { en: formData.seedNameEn, ta: formData.seedNameTa },
        farmer: { en: user.name, ta: user.name },
        location: { en: `${formData.village}, ${formData.district}`, ta: `${formData.village}, ${formData.district}` },
        price: parseFloat(formData.price),
        category: { en: formData.category, ta: formData.category },
        variety: { en: formData.varietyEn, ta: formData.varietyTa },
        description: { en: formData.descriptionEn, ta: formData.descriptionTa },
        quantity: formData.quantity,
        minimumOrder: formData.minimumOrder,
        district: formData.district,
        village: formData.village,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        email: formData.email,
        organic: formData.organic,
        traditional: formData.traditional,
        nonGmo: formData.nonGmo,
        pesticideFree: formData.pesticideFree,
        tags: [
          formData.nonGmo ? "Non-GMO" : "",
          formData.pesticideFree ? "Pesticide Free" : ""
        ].filter(Boolean),
        image: "", // Placeholder
        farmerId: userId,
        status: "active",
      })

      router.push("/farmer/dashboard")
    } catch (error) {
      console.error("Error adding seed:", error)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev: FormData) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-gray-950 font-sans">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/farmer/dashboard" className="flex items-center space-x-2 text-gray-800 dark:text-gray-200">
                <ArrowLeft className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wider">{t.back}</span>
              </Link>
              <div className="flex items-center space-x-2">
                <Sprout className="h-8 w-8 text-green-600" />
                <h1 className="text-2xl font-bold text-green-800 dark:text-green-500 uppercase tracking-tight">{t.add_new_seed}</h1>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setLanguage(language === "en" ? "ta" : "en")}>
                {language === "en" ? "தமிழ்" : "English"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 uppercase tracking-tighter">{t.add_new_seed}</h2>
            <p className="text-gray-600 dark:text-gray-400 font-medium italic">{t.subtitle_list_seeds}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <Card className="bg-white dark:bg-gray-800 shadow-md border-0 ring-1 ring-gray-200 dark:ring-gray-700 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <CardTitle className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-[0.2em] font-black">{t.basic_info}</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="seedNameEn" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                        {t.seed_name} (English)
                      </Label>
                      <Input
                        id="seedNameEn"
                        placeholder={t.seed_name_placeholder}
                        value={formData.seedNameEn}
                        onChange={(e) => handleInputChange("seedNameEn", e.target.value)}
                        required
                        className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                      />
                      {errors.seedNameEn && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.seedNameEn}</p>}
                    </div>
                    <div>
                      <Label htmlFor="seedNameTa" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                        {t.seed_name} (தமிழ்)
                      </Label>
                      <Input
                        id="seedNameTa"
                        placeholder="எ.கா., பாரம்பரிய பொன்னி அரிசி"
                        value={formData.seedNameTa}
                        onChange={(e) => handleInputChange("seedNameTa", e.target.value)}
                        required
                        className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="category" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.category}
                    </Label>
                    <Select value={formData.category} onValueChange={(value: string) => handleInputChange("category", value)}>
                      <SelectTrigger className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium h-auto py-3.5">
                        <SelectValue placeholder={t.select_category} />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-100 rounded-xl">
                        {categories.map((category, index) => (
                          <SelectItem
                            key={index}
                            value={category.en}
                            className="text-gray-900 dark:text-gray-200"
                          >
                            {category[language]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.category && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.category}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <Label htmlFor="varietyEn" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.variety} (English)
                    </Label>
                    <Input
                      id="varietyEn"
                      placeholder={t.variety_placeholder}
                      value={formData.varietyEn}
                      onChange={(e) => handleInputChange("varietyEn", e.target.value)}
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <Label htmlFor="varietyTa" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.variety} (தமிழ்)
                    </Label>
                    <Input
                      id="varietyTa"
                      placeholder="வகை அல்லது வகையை உள்ளிடவும்"
                      value={formData.varietyTa}
                      onChange={(e) => handleInputChange("varietyTa", e.target.value)}
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <Label htmlFor="descriptionEn" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.description} (English)
                    </Label>
                    <Textarea
                      id="descriptionEn"
                      placeholder={t.description_placeholder}
                      value={formData.descriptionEn}
                      onChange={(e) => handleInputChange("descriptionEn", e.target.value)}
                      rows={4}
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <Label htmlFor="descriptionTa" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.description} (தமிழ்)
                    </Label>
                    <Textarea
                      id="descriptionTa"
                      placeholder="விளக்கத்தை உள்ளிடவும்"
                      value={formData.descriptionTa}
                      onChange={(e) => handleInputChange("descriptionTa", e.target.value)}
                      rows={4}
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pricing & Stock */}
            <Card className="bg-white dark:bg-gray-800 shadow-md border-0 ring-1 ring-gray-200 dark:ring-gray-700 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <CardTitle className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-[0.2em] font-black">{t.pricing_stock}</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div>
                    <Label htmlFor="price" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.price_kg}
                    </Label>
                    <Input
                      id="price"
                      type="number"
                      placeholder={t.price_placeholder}
                      value={formData.price}
                      onChange={(e) => handleInputChange("price", e.target.value)}
                      required
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                    {errors.price && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.price}</p>}
                  </div>
                  <div>
                    <Label htmlFor="quantity" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.available_qty}
                    </Label>
                    <Input
                      id="quantity"
                      type="number"
                      placeholder={t.quantity_placeholder}
                      value={formData.quantity}
                      onChange={(e) => handleInputChange("quantity", e.target.value)}
                      required
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                    {errors.quantity && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.quantity}</p>}
                  </div>
                  <div>
                    <Label htmlFor="minimumOrder" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.min_order}
                    </Label>
                    <Input
                      id="minimumOrder"
                      type="number"
                      placeholder={t.min_order_placeholder}
                      value={formData.minimumOrder}
                      onChange={(e) => handleInputChange("minimumOrder", e.target.value)}
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Certifications */}
            <Card className="bg-white dark:bg-gray-800 shadow-md border-0 ring-1 ring-gray-200 dark:ring-gray-700 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <CardTitle className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-[0.2em] font-black">{t.certifications}</CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="organic"
                      checked={formData.organic}
                      onCheckedChange={(checked: boolean) => handleInputChange("organic", checked)}
                      className="rounded-md h-5 w-5 border-emerald-600"
                    />
                    <Label htmlFor="organic" className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      {t.organic_certified}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="traditional"
                      checked={formData.traditional}
                      onCheckedChange={(checked: boolean) => handleInputChange("traditional", checked)}
                      className="rounded-md h-5 w-5 border-emerald-600"
                    />
                    <Label htmlFor="traditional" className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      {t.traditional_heirloom}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="nonGmo"
                      checked={formData.nonGmo}
                      onCheckedChange={(checked: boolean) => handleInputChange("nonGmo", checked)}
                      className="rounded-md h-5 w-5 border-emerald-600"
                    />
                    <Label htmlFor="nonGmo" className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      {t.non_gmo}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="pesticideFree"
                      checked={formData.pesticideFree}
                      onCheckedChange={(checked: boolean) => handleInputChange("pesticideFree", checked)}
                      className="rounded-md h-5 w-5 border-emerald-600"
                    />
                    <Label htmlFor="pesticideFree" className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      {t.pesticide_free}
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Images */}
            <Card className="bg-white dark:bg-gray-800 shadow-md border-0 ring-1 ring-gray-200 dark:ring-gray-700 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <CardTitle className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-[0.2em] font-black">{t.images}</CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-[2rem] p-12 text-center bg-gray-50/50 dark:bg-gray-900/50">
                  <Upload className="h-10 w-10 text-emerald-600 mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-gray-100 mb-1">{t.upload_images}</p>
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">{t.drag_drop}</p>
                  <Button type="button" variant="outline" className="mt-8 px-8 py-3 rounded-xl border-emerald-600 text-emerald-600 font-black text-[10px] uppercase tracking-widest hover:bg-emerald-50 bg-transparent">
                    {t.select_images}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card className="bg-white dark:bg-gray-800 shadow-md border-0 ring-1 ring-gray-200 dark:ring-gray-700 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <CardTitle className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-[0.2em] font-black">{t.location}</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <Label htmlFor="district" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.district}
                    </Label>
                    <Select value={formData.district} onValueChange={(value: string) => handleInputChange("district", value)}>
                      <SelectTrigger className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium h-auto py-3.5">
                        <SelectValue placeholder={t.select_district} />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-100 rounded-xl">
                        {districts.map((district) => (
                          <SelectItem key={district} value={district} className="text-gray-900 dark:text-gray-200">
                            {district}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.district && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.district}</p>}
                  </div>
                  <div>
                    <Label htmlFor="village" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.village}
                    </Label>
                    <Input
                      id="village"
                      placeholder={t.village_placeholder}
                      value={formData.village}
                      onChange={(e) => handleInputChange("village", e.target.value)}
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card className="bg-white dark:bg-gray-800 shadow-md border-0 ring-1 ring-gray-200 dark:ring-gray-700 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <CardTitle className="text-gray-900 dark:text-gray-100 text-xs uppercase tracking-[0.2em] font-black">{t.contact}</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div>
                    <Label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.phone}
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder={t.phone_placeholder}
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      required
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                    {errors.phone && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.phone}</p>}
                  </div>
                  <div>
                    <Label htmlFor="whatsapp" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.whatsapp}
                    </Label>
                    <Input
                      id="whatsapp"
                      type="tel"
                      placeholder={t.whatsapp_placeholder}
                      value={formData.whatsapp}
                      onChange={(e) => handleInputChange("whatsapp", e.target.value)}
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 block">
                      {t.email}
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={t.email_placeholder}
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
                      className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl font-medium"
                    />
                    {errors.email && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.email}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-6 pb-20">
              <Button type="button" variant="ghost" onClick={() => router.back()} className="text-gray-400 font-black text-xs uppercase tracking-widest hover:text-red-600">
                {t.cancel}
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-12 py-6 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-emerald-200 dark:shadow-none">
                {t.save_listing}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
