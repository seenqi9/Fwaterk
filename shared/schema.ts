import { pgTable, text, serial, integer, boolean, timestamp, numeric, date } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models (MANDATORY for Replit Auth)
export * from "./models/auth";

// Clients (Individual)
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), 
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
});

export const insertClientSchema = createInsertSchema(clients).omit({ id: true, userId: true });

// Companies
export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  taxNumber: text("tax_number"),
  commercialRegister: text("commercial_register"),
  contactPerson: text("contact_person"),
});

export const insertCompanySchema = createInsertSchema(companies).omit({ id: true, userId: true });

// Products
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price").notNull(),
  stockQuantity: integer("stock_quantity").default(0).notNull(),
  isInventoryTracked: boolean("is_inventory_tracked").default(false).notNull(),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true, userId: true });

// Invoices
export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  clientId: integer("client_id"),
  companyId: integer("company_id"),
  invoiceNumber: text("invoice_number").notNull(),
  date: date("date").defaultNow().notNull(),
  invoiceTime: text("invoice_time"),
  dueDate: date("due_date").notNull(),
  status: text("status", { enum: ["DRAFT", "SENT", "PAID", "PARTIAL", "OVERDUE", "CANCELLED"] }).default("DRAFT").notNull(),
  totalAmount: numeric("total_amount").default("0").notNull(),
  paidAmount: numeric("paid_amount").default("0").notNull(),
  invoiceType: text("invoice_type", { enum: ["QUOTE", "B2C", "B2B"] }).default("B2C").notNull(),
  vatRate: numeric("vat_rate").default("15").notNull(),
  vatAmount: numeric("vat_amount").default("0").notNull(),
  subtotal: numeric("subtotal").default("0").notNull(),
  discountType: text("discount_type", { enum: ["percentage", "fixed"] }).default("fixed"),
  discountAmount: numeric("discount_amount").default("0").notNull(),
  notes: text("notes"),
  sellerName: text("seller_name"),
  sellerVatNumber: text("seller_vat_number"),
  sellerAddress: text("seller_address"),
  buyerName: text("buyer_name"),
  buyerVatNumber: text("buyer_vat_number"),
  buyerAddress: text("buyer_address"),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, userId: true, totalAmount: true, vatAmount: true, subtotal: true, invoiceTime: true });

// Invoice Items
export const invoiceItems = pgTable("invoice_items", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id").notNull(),
  productId: integer("product_id"), 
  description: text("description").notNull(),
  quantity: integer("quantity").default(1).notNull(),
  price: numeric("price").notNull(),
});

export const insertInvoiceItemSchema = createInsertSchema(invoiceItems).omit({ id: true });

// Expenses
export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  description: text("description").notNull(),
  amount: numeric("amount").notNull(),
  date: date("date").defaultNow().notNull(),
  category: text("category").notNull(),
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true, userId: true });

// Relations
export const clientsRelations = relations(clients, ({ one, many }) => ({
  invoices: many(invoices),
}));

export const companiesRelations = relations(companies, ({ one, many }) => ({
  invoices: many(invoices),
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  client: one(clients, {
    fields: [invoices.clientId],
    references: [clients.id],
  }),
  company: one(companies, {
    fields: [invoices.companyId],
    references: [companies.id],
  }),
  items: many(invoiceItems),
}));

export const invoiceItemsRelations = relations(invoiceItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceItems.invoiceId],
    references: [invoices.id],
  }),
  product: one(products, {
    fields: [invoiceItems.productId],
    references: [products.id],
  }),
}));

// API Types
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;

export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;

export type InvoiceItem = typeof invoiceItems.$inferSelect;
export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;

export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;

export type CreateInvoiceRequest = InsertInvoice & {
  items: Omit<InsertInvoiceItem, "invoiceId">[];
};

export type InvoiceWithDetails = Invoice & { 
  client: Client | null; 
  company: Company | null;
  items: InvoiceItem[] 
};

export type InvoiceWithClient = Invoice & { client: Client; items: InvoiceItem[] };
