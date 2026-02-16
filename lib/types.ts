export interface Seed {
    id: string
    name: { en: string; ta: string }
    farmer: { en: string; ta: string }
    location: { en: string; ta: string }
    price: number
    category: { en: string; ta: string }
    variety: { en: string; ta: string }
    description: { en: string; ta: string }
    quantity: string
    minimumOrder: string
    district: string
    village: string
    phone: string
    whatsapp?: string
    email: string
    organic: boolean
    traditional: boolean
    nonGmo: boolean
    pesticideFree: boolean
    tags: string[]
    image?: string
    rating: number
    views: number
    inquiries: number
    status: "active" | "soldOut" | "pending"
    dateAdded: string
    farmerId: string
}

export interface User {
    id: string
    name: string
    email: string
    phone: string
    userType: "farmer" | "buyer"
    district: string
    location: string
    farmSize?: string
    experience?: string
    specialization?: string
}

export interface Inquiry {
    id: string
    seedId: string
    seedName: { en: string; ta: string }
    buyerId: string
    buyerName: string
    buyerPhone: string
    buyerEmail: string
    farmerId: string
    message: { en: string; ta: string }
    date: string
    status: "pending" | "replied" | "closed"
}

export interface Wishlist {
    id: string
    buyerId: string
    seedId: string
    dateAdded: string
}

export interface CartItem {
    id: string
    buyerId: string
    seedId: string
    quantity: number
    dateAdded: string
}

export interface Order {
    id: string
    buyerId: string
    buyerName: string
    items: {
        seedId: string
        seedName: { en: string; ta: string }
        quantity: number
        price: number
        farmerId: string
        image?: string
    }[]
    totalAmount: number
    status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
    date: string
    shippingAddress: string
    paymentMethod: string
}

export interface PlantScan {
    id: string
    userId: string
    imageUrl?: string
    diseaseName: string
    confidence: number
    severity: string
    description: string
    organicTreatment: string[]
    chemicalTreatment: string[]
    dosageGuide: string
    sprayInterval: string
    safetyNotes: string
    scanType: "health" | "quality"
    lotScore?: number
    harvestReadyAt?: string
    createdAt: string
}

export interface CropLog {
    id: string
    userId: string
    variety: string
    plantingDate: string
    fertilizerLog?: string
    sprayLog?: string
    yieldNotes?: string
    createdAt: string
}
