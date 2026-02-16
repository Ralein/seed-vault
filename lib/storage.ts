"use server"

import { db } from "./db"
import { users, seeds, inquiries, wishlist, cartItems, orders, plantScans, cropLogs } from "./db/schema"
import { eq, and, sql, desc } from "drizzle-orm"
import { type Seed, type User, type Inquiry, type Wishlist, type CartItem, type Order, type PlantScan, type CropLog } from "./types"

// Helper to map DB user to App user
const mapUser = (u: any): User => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    userType: u.userType as "farmer" | "buyer",
    district: u.district,
    location: u.location,
    farmSize: u.farmSize || undefined,
    experience: u.experience || undefined,
    specialization: u.specialization || undefined,
})

// --- Individual Server Actions ---

export async function getSeeds(): Promise<Seed[]> {
    const allSeeds = await db.select().from(seeds)
    return allSeeds.map((s: any) => ({
        ...s,
        dateAdded: s.dateAdded.toISOString(),
        inquiries: s.inquiriesCount
    })) as Seed[]
}

export async function addSeed(seed: Omit<Seed, "id" | "views" | "inquiries" | "rating" | "dateAdded">) {
    const [newSeed] = await db.insert(seeds).values({
        name: seed.name,
        farmer: seed.farmer,
        location: seed.location,
        price: seed.price,
        category: seed.category,
        variety: seed.variety,
        description: seed.description,
        quantity: seed.quantity,
        minimumOrder: seed.minimumOrder,
        district: seed.district,
        village: seed.village,
        phone: seed.phone,
        whatsapp: seed.whatsapp,
        email: seed.email,
        organic: seed.organic,
        traditional: seed.traditional,
        nonGmo: seed.nonGmo,
        pesticideFree: seed.pesticideFree,
        tags: seed.tags,
        image: seed.image,
        farmerId: seed.farmerId,
        status: "active",
    }).returning()

    return {
        ...newSeed,
        dateAdded: newSeed.dateAdded.toISOString(),
        inquiries: 0
    } as Seed
}

export async function updateSeed(id: string, updates: Partial<Seed>) {
    const drizzleUpdates: any = { ...updates }
    if (updates.dateAdded) drizzleUpdates.dateAdded = new Date(updates.dateAdded)
    delete drizzleUpdates.id
    delete drizzleUpdates.inquiries

    const [updated] = await db.update(seeds)
        .set(drizzleUpdates)
        .where(eq(seeds.id, id))
        .returning()

    return {
        ...updated,
        dateAdded: updated.dateAdded.toISOString(),
        inquiries: updated.inquiriesCount
    } as Seed
}

export async function deleteSeed(id: string) {
    await db.delete(seeds).where(eq(seeds.id, id))
}

export async function getUsers(): Promise<User[]> {
    const allUsers = await db.select().from(users)
    return allUsers.map(mapUser)
}

export async function addUser(user: Omit<User, "id">) {
    const [newUser] = await db.insert(users).values({
        name: user.name,
        email: user.email,
        phone: user.phone,
        userType: user.userType,
        district: user.district,
        location: user.location,
        farmSize: user.farmSize,
        experience: user.experience,
        specialization: user.specialization,
    }).returning()
    return mapUser(newUser)
}

export async function getUserById(id: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.id, id))
    return user ? mapUser(user) : null
}

export async function getUserByEmail(email: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email))
    return user ? mapUser(user) : null
}

export async function getInquiries(): Promise<Inquiry[]> {
    const allInquiries = await db.select().from(inquiries)
    return allInquiries.map((i: any) => ({
        ...i,
        date: i.date.toISOString(),
    })) as Inquiry[]
}

export async function addInquiry(inquiry: Omit<Inquiry, "id" | "date" | "status">) {
    const [newInquiry] = await db.insert(inquiries).values({
        seedId: inquiry.seedId,
        seedName: inquiry.seedName,
        buyerId: inquiry.buyerId,
        buyerName: inquiry.buyerName,
        buyerPhone: inquiry.buyerPhone,
        buyerEmail: inquiry.buyerEmail,
        farmerId: inquiry.farmerId,
        message: inquiry.message,
        status: "pending",
    }).returning()

    await db.update(seeds)
        .set({ inquiriesCount: sql`${seeds.inquiriesCount} + 1` })
        .where(eq(seeds.id, inquiry.seedId))

    return {
        ...newInquiry,
        date: newInquiry.date.toISOString(),
    } as Inquiry
}

export async function getWishlist(): Promise<Wishlist[]> {
    const allWishlist = await db.select().from(wishlist)
    return allWishlist.map((w: any) => ({
        ...w,
        dateAdded: w.dateAdded.toISOString()
    })) as Wishlist[]
}

export async function addToWishlist(buyerId: string, seedId: string) {
    const [exists] = await db.select().from(wishlist).where(and(eq(wishlist.buyerId, buyerId), eq(wishlist.seedId, seedId)))
    if (!exists) {
        const [newItem] = await db.insert(wishlist).values({
            buyerId,
            seedId,
        }).returning()
        return {
            ...newItem,
            dateAdded: newItem.dateAdded.toISOString()
        } as Wishlist
    }
    return null
}

export async function removeFromWishlist(buyerId: string, seedId: string) {
    await db.delete(wishlist).where(and(eq(wishlist.buyerId, buyerId), eq(wishlist.seedId, seedId)))
}

export async function getCart(buyerId: string): Promise<CartItem[]> {
    const items = await db.select().from(cartItems).where(eq(cartItems.buyerId, buyerId))
    return items.map((c: any) => ({
        ...c,
        dateAdded: c.dateAdded.toISOString()
    })) as CartItem[]
}

export async function addToCart(buyerId: string, seedId: string, quantity: number) {
    const [existing] = await db.select().from(cartItems).where(and(eq(cartItems.buyerId, buyerId), eq(cartItems.seedId, seedId)))
    if (existing) {
        await db.update(cartItems)
            .set({ quantity: (existing as any).quantity + quantity })
            .where(eq(cartItems.id, (existing as any).id))
    } else {
        await db.insert(cartItems).values({
            buyerId,
            seedId,
            quantity,
        })
    }
}

export async function removeFromCart(buyerId: string, itemId: string) {
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.buyerId, buyerId)))
}

export async function clearCart(buyerId: string) {
    await db.delete(cartItems).where(eq(cartItems.buyerId, buyerId))
}

export async function getOrders(): Promise<Order[]> {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.date))
    return allOrders.map((o: any) => ({
        ...o,
        items: o.items as any,
        date: o.date.toISOString(),
    })) as Order[]
}

export async function getOrdersByBuyerId(buyerId: string): Promise<Order[]> {
    const allOrders = await db.select().from(orders).where(eq(orders.buyerId, buyerId)).orderBy(desc(orders.date))
    return allOrders.map((o: any) => ({
        ...o,
        items: o.items as any,
        date: o.date.toISOString(),
    })) as Order[]
}

export async function getOrdersByFarmerId(farmerId: string): Promise<Order[]> {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.date))
    // Filter orders that contain items from this farmer
    const farmerOrders = allOrders.filter((o: any) => {
        const items = o.items as any[]
        return items.some(item => item.farmerId === farmerId)
    })

    return farmerOrders.map((o: any) => ({
        ...o,
        items: (o.items as any[]).filter(item => item.farmerId === farmerId),
        date: o.date.toISOString(),
    })) as Order[]
}

export async function createOrder(order: Omit<Order, "id" | "date" | "status">) {
    const [newOrder] = await db.insert(orders).values({
        buyerId: order.buyerId,
        buyerName: order.buyerName,
        items: order.items as any,
        totalAmount: order.totalAmount,
        shippingAddress: order.shippingAddress,
        paymentMethod: order.paymentMethod,
        status: "pending"
    }).returning()
    return {
        ...newOrder,
        items: newOrder.items as any,
        date: newOrder.date.toISOString(),
    } as Order
}

export async function getCurrentUser(): Promise<User | null> {
    return null
}


export async function getPlantScans(userId: string): Promise<PlantScan[]> {
    const scans = await db.select().from(plantScans).where(eq(plantScans.userId, userId)).orderBy(desc(plantScans.createdAt))
    return scans.map((s: any) => ({
        ...s,
        createdAt: s.createdAt.toISOString()
    })) as PlantScan[]
}

export async function addPlantScan(scan: Omit<PlantScan, "id" | "createdAt">) {
    try {
        const [newScan] = await db.insert(plantScans).values({
            userId: scan.userId,
            imageUrl: scan.imageUrl,
            diseaseName: scan.diseaseName,
            confidence: scan.confidence,
            severity: scan.severity,
            description: scan.description,
            organicTreatment: scan.organicTreatment,
            chemicalTreatment: scan.chemicalTreatment,
            dosageGuide: scan.dosageGuide,
            sprayInterval: scan.sprayInterval,
            safetyNotes: scan.safetyNotes,
            scanType: scan.scanType,
            lotScore: scan.lotScore,
            harvestReadyAt: scan.harvestReadyAt ? new Date(scan.harvestReadyAt) : null,
        }).returning()

        return {
            ...newScan,
            createdAt: newScan.createdAt.toISOString(),
            harvestReadyAt: newScan.harvestReadyAt?.toISOString(),
        } as PlantScan
    } catch (error) {
        console.error("Database error in addPlantScan:", error)
        throw error
    }
}

export async function getCropLogs(userId: string): Promise<CropLog[]> {
    const logs = await db.select().from(cropLogs).where(eq(cropLogs.userId, userId)).orderBy(desc(cropLogs.createdAt))
    return logs.map((l: any) => ({
        ...l,
        plantingDate: l.plantingDate.toISOString(),
        createdAt: l.createdAt.toISOString()
    })) as CropLog[]
}

export async function addCropLog(log: Omit<CropLog, "id" | "createdAt">) {
    const [newLog] = await db.insert(cropLogs).values({
        userId: log.userId,
        variety: log.variety,
        plantingDate: new Date(log.plantingDate),
        fertilizerLog: log.fertilizerLog,
        sprayLog: log.sprayLog,
        yieldNotes: log.yieldNotes,
    }).returning()

    return {
        ...newLog,
        plantingDate: newLog.plantingDate.toISOString(),
        createdAt: newLog.createdAt.toISOString()
    } as CropLog
}

export async function clearPlantScans(userId: string) {
    await db.delete(plantScans).where(eq(plantScans.userId, userId))
}

export async function logout() {
}

// --- Deleted storage object for Server Action compliance ---
