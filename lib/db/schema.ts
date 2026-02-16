import { pgTable, text, timestamp, integer, boolean, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { randomUUID } from "node:crypto";

export const users = pgTable("users", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    phone: text("phone").notNull(),
    userType: text("user_type").notNull(), // "farmer" | "buyer"
    district: text("district").notNull(),
    location: text("location").notNull(),
    farmSize: text("farm_size"),
    experience: text("experience"),
    specialization: text("specialization"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
    seeds: many(seeds),
    buyerInquiries: many(inquiries, { relationName: "buyerInquiries" }),
    farmerInquiries: many(inquiries, { relationName: "farmerInquiries" }),
    plantScans: many(plantScans),
}));

export const seeds = pgTable("seeds", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    name: jsonb("name").$type<{ en: string; ta: string }>().notNull(),
    farmer: jsonb("farmer").$type<{ en: string; ta: string }>().notNull(),
    location: jsonb("location").$type<{ en: string; ta: string }>().notNull(),
    price: doublePrecision("price").notNull(),
    category: jsonb("category").$type<{ en: string; ta: string }>().notNull(),
    variety: jsonb("variety").$type<{ en: string; ta: string }>().notNull(),
    description: jsonb("description").$type<{ en: string; ta: string }>().notNull(),
    quantity: text("quantity").notNull(),
    minimumOrder: text("minimum_order").notNull(),
    district: text("district").notNull(),
    village: text("village").notNull(),
    phone: text("phone").notNull(),
    whatsapp: text("whatsapp"),
    email: text("email").notNull(),
    organic: boolean("organic").notNull(),
    traditional: boolean("traditional").notNull(),
    nonGmo: boolean("non_gmo").notNull(),
    pesticideFree: boolean("pesticide_free").notNull(),
    tags: text("tags").array().notNull(),
    image: text("image"),
    rating: doublePrecision("rating").default(0).notNull(),
    views: integer("views").default(0).notNull(),
    inquiriesCount: integer("inquiries_count").default(0).notNull(),
    status: text("status").default("active").notNull(), // "active" | "soldOut" | "pending"
    dateAdded: timestamp("date_added").defaultNow().notNull(),
    farmerId: text("farmer_id").references(() => users.id).notNull(),
});

export const seedsRelations = relations(seeds, ({ one, many }) => ({
    farmerRef: one(users, {
        fields: [seeds.farmerId],
        references: [users.id],
    }),
    inquiries: many(inquiries),
}));

export const inquiries = pgTable("inquiries", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    seedId: text("seed_id").references(() => seeds.id).notNull(),
    seedName: jsonb("seed_name").$type<{ en: string; ta: string }>().notNull(),
    buyerId: text("buyer_id").references(() => users.id).notNull(),
    buyerName: text("buyer_name").notNull(),
    buyerPhone: text("buyer_phone").notNull(),
    buyerEmail: text("buyer_email").notNull(),
    farmerId: text("farmer_id").references(() => users.id).notNull(),
    message: jsonb("message").$type<{ en: string; ta: string }>().notNull(),
    date: timestamp("date").defaultNow().notNull(),
    status: text("status").default("pending").notNull(), // "pending" | "replied" | "closed"
});

export const inquiriesRelations = relations(inquiries, ({ one }) => ({
    seed: one(seeds, {
        fields: [inquiries.seedId],
        references: [seeds.id],
    }),
    buyer: one(users, {
        fields: [inquiries.buyerId],
        references: [users.id],
        relationName: "buyerInquiries",
    }),
    farmer: one(users, {
        fields: [inquiries.farmerId],
        references: [users.id],
        relationName: "farmerInquiries",
    }),
}));

export const wishlist = pgTable("wishlist", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    buyerId: text("buyer_id").references(() => users.id).notNull(),
    seedId: text("seed_id").references(() => seeds.id).notNull(),
    dateAdded: timestamp("date_added").defaultNow().notNull(),
});

export const cartItems = pgTable("cart_items", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    buyerId: text("buyer_id").references(() => users.id).notNull(),
    seedId: text("seed_id").references(() => seeds.id).notNull(),
    quantity: integer("quantity").notNull(),
    dateAdded: timestamp("date_added").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    buyerId: text("buyer_id").references(() => users.id).notNull(),
    buyerName: text("buyer_name").notNull(),
    items: jsonb("items").notNull(), // Array of items
    totalAmount: doublePrecision("total_amount").notNull(),
    status: text("status").default("pending").notNull(), // "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
    date: timestamp("date").defaultNow().notNull(),
    shippingAddress: text("shipping_address").notNull(),
    paymentMethod: text("payment_method").notNull(),
});

export const plantScans = pgTable("plant_scans", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    userId: text("user_id").references(() => users.id).notNull(),
    imageUrl: text("image_url"),
    diseaseName: text("disease_name").notNull(),
    confidence: doublePrecision("confidence").notNull(),
    severity: text("severity").notNull(),
    description: text("description").notNull(),
    organicTreatment: jsonb("organic_treatment").$type<string[]>().notNull(),
    chemicalTreatment: jsonb("chemical_treatment").$type<string[]>().notNull(),
    dosageGuide: text("dosage_guide").notNull(),
    sprayInterval: text("spray_interval").notNull(),
    safetyNotes: text("safety_notes").notNull(),
    scanType: text("scan_type").default("health").notNull(), // "health" | "quality"
    lotScore: integer("lot_score"), // 0-100 for buyers
    harvestReadyAt: timestamp("harvest_ready_at"), // Calculated from spray date
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cropLogs = pgTable("crop_logs", {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    userId: text("user_id").references(() => users.id).notNull(),
    variety: text("variety").notNull(),
    plantingDate: timestamp("planting_date").notNull(),
    fertilizerLog: text("fertilizer_log"),
    sprayLog: text("spray_log"),
    yieldNotes: text("yield_notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const plantScansRelations = relations(plantScans, ({ one }) => ({
    user: one(users, {
        fields: [plantScans.userId],
        references: [users.id],
    }),
}));

export const cropLogsRelations = relations(cropLogs, ({ one }) => ({
    user: one(users, {
        fields: [cropLogs.userId],
        references: [users.id],
    }),
}));
