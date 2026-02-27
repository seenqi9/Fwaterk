import {
  clients, products, invoices, invoiceItems, expenses, companies, users,
  type Client, type InsertClient,
  type Company, type InsertCompany,
  type Product, type InsertProduct,
  type Invoice, type InsertInvoice, type InvoiceWithClient,
  type InvoiceItem, type InsertInvoiceItem,
  type Expense, type InsertExpense,
  type User, type UpsertUser
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: Omit<UpsertUser, "id">): Promise<User>;
  getUsers(): Promise<User[]>;
  getUsersByOwner(ownerId: string): Promise<User[]>;
  updateUser(id: string, user: Partial<UpsertUser>): Promise<User | undefined>;
  updateUserPassword(id: string, password: string): Promise<void>;
  deleteUser(id: string): Promise<void>;
  // Clients
  getClients(userId: string): Promise<Client[]>;
  getClient(id: number): Promise<Client | undefined>;
  createClient(client: InsertClient & { userId: string }): Promise<Client>;
  updateClient(id: number, client: Partial<InsertClient>): Promise<Client | undefined>;
  deleteClient(id: number): Promise<void>;

  // Companies
  getCompanies(userId: string): Promise<Company[]>;
  getCompany(id: number): Promise<Company | undefined>;
  createCompany(company: InsertCompany & { userId: string }): Promise<Company>;
  updateCompany(id: number, company: Partial<InsertCompany>): Promise<Company | undefined>;
  deleteCompany(id: number): Promise<void>;

  // Products
  getProducts(userId: string): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct & { userId: string }): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<void>;

  // Invoices
  getInvoices(userId: string): Promise<(Invoice & { client: Client | null; company: Company | null })[]>;
  getInvoicesByType(userId: string, invoiceType: string): Promise<(Invoice & { client: Client | null; company: Company | null })[]>;
  getInvoice(id: number): Promise<(Invoice & { client: Client | null; company: Company | null; items: InvoiceItem[] }) | undefined>;
  getNextInvoiceNumber(userId: string, invoiceType: string): Promise<string>;
  createInvoice(
    invoice: InsertInvoice & { userId: string },
    items: Omit<InsertInvoiceItem, "invoiceId">[]
  ): Promise<Invoice>;
  updateInvoiceStatus(id: number, status: string, paidAmount?: string): Promise<Invoice | undefined>;

  // Expenses
  getExpenses(userId: string): Promise<Expense[]>;
  createExpense(expense: InsertExpense & { userId: string }): Promise<Expense>;
  deleteExpense(id: number): Promise<void>;

  // Dashboard
  getDashboardStats(userId: string): Promise<{
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    invoiceCount: number;
  }>;

  // Reports
  getTopSellingProducts(userId: string, startDate?: string, endDate?: string): Promise<{
    productId: number | null;
    productName: string;
    totalQuantity: number;
    totalRevenue: number;
  }[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: Omit<UpsertUser, "id">): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUsersByOwner(ownerId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.ownerId, ownerId));
  }

  async updateUser(id: string, update: Partial<UpsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(update).where(eq(users.id, id)).returning();
    return updated;
  }

  async updateUserPassword(id: string, password: string): Promise<void> {
    await db.update(users).set({ password }).where(eq(users.id, id));
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Clients
  async getClients(userId: string): Promise<Client[]> {
    return await db.select().from(clients).where(eq(clients.userId, userId));
  }

  async getClient(id: number): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async createClient(client: InsertClient & { userId: string }): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async updateClient(id: number, update: Partial<InsertClient>): Promise<Client | undefined> {
    const [updated] = await db.update(clients).set(update).where(eq(clients.id, id)).returning();
    return updated;
  }

  async deleteClient(id: number): Promise<void> {
    await db.delete(clients).where(eq(clients.id, id));
  }

  // Companies
  async getCompanies(userId: string): Promise<Company[]> {
    return await db.select().from(companies).where(eq(companies.userId, userId));
  }

  async getCompany(id: number): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async createCompany(company: InsertCompany & { userId: string }): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }

  async updateCompany(id: number, update: Partial<InsertCompany>): Promise<Company | undefined> {
    const [updated] = await db.update(companies).set(update).where(eq(companies.id, id)).returning();
    return updated;
  }

  async deleteCompany(id: number): Promise<void> {
    await db.delete(companies).where(eq(companies.id, id));
  }

  // Products
  async getProducts(userId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.userId, userId));
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct & { userId: string }): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db.update(products).set(product).where(eq(products.id, id)).returning();
    return updated;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Invoices
  async getInvoices(userId: string): Promise<(Invoice & { client: Client | null; company: Company | null })[]> {
    const result = await db.query.invoices.findMany({
      where: eq(invoices.userId, userId),
      with: {
        client: true,
        company: true
      },
      orderBy: [desc(invoices.date)]
    });
    return result;
  }

  async getInvoicesByType(userId: string, invoiceType: string): Promise<(Invoice & { client: Client | null; company: Company | null })[]> {
    const result = await db.query.invoices.findMany({
      where: and(eq(invoices.userId, userId), eq(invoices.invoiceType, invoiceType as any)),
      with: {
        client: true,
        company: true
      },
      orderBy: [desc(invoices.date)]
    });
    return result;
  }

  async getNextInvoiceNumber(userId: string, invoiceType: string): Promise<string> {
    const prefix = invoiceType === "QUOTE" ? "QT" : "INV";
    const pattern = `${prefix}-%`;
    
    const typeCondition = invoiceType === "QUOTE"
      ? eq(invoices.invoiceType, "QUOTE")
      : sql`${invoices.invoiceType} IN ('B2C', 'B2B')`;
    
    const result = await db.select({
      maxNum: sql<number>`COALESCE(MAX(
        CAST(SUBSTRING(${invoices.invoiceNumber} FROM '${sql.raw(prefix)}-([0-9]+)') AS INTEGER)
      ), 0)`
    })
      .from(invoices)
      .where(and(
        eq(invoices.userId, userId),
        typeCondition,
        sql`${invoices.invoiceNumber} LIKE ${pattern}`
      ));
    
    const maxNum = result[0]?.maxNum || 0;
    return `${prefix}-${String(maxNum + 1).padStart(4, '0')}`;
  }

  async getInvoice(id: number): Promise<(Invoice & { client: Client | null; company: Company | null; items: InvoiceItem[] }) | undefined> {
    const result = await db.query.invoices.findFirst({
      where: eq(invoices.id, id),
      with: {
        client: true,
        company: true,
        items: true
      }
    });
    return result;
  }

  async createInvoice(
    invoiceData: InsertInvoice & { userId: string },
    itemsData: Omit<InsertInvoiceItem, "invoiceId">[]
  ): Promise<Invoice> {
    return await db.transaction(async (tx) => {
      const subtotal = itemsData.reduce((sum, item) => {
        const price = Number(item.price) || 0;
        const quantity = item.quantity || 0;
        return sum + (price * quantity);
      }, 0);

      const discountType = (invoiceData as any).discountType || "fixed";
      const discountInput = Number((invoiceData as any).discountAmount) || 0;
      let discountValue = 0;
      if (discountType === "percentage") {
        discountValue = subtotal * (discountInput / 100);
      } else {
        discountValue = discountInput;
      }
      const afterDiscount = Math.max(0, subtotal - discountValue);

      const vatRate = Number(invoiceData.vatRate) || 15;
      const vatAmount = afterDiscount * (vatRate / 100);
      const totalAmount = afterDiscount + vatAmount;

      const [invoice] = await tx.insert(invoices).values({
        ...invoiceData,
        subtotal: subtotal.toString(),
        vatAmount: vatAmount.toString(),
        totalAmount: totalAmount.toString()
      }).returning();

      if (itemsData.length > 0) {
        await tx.insert(invoiceItems).values(
          itemsData.map(item => ({ ...item, invoiceId: invoice.id }))
        );

        // Update stock levels only for inventory-tracked products (with userId check for security)
        for (const item of itemsData) {
          if (item.productId && item.quantity && item.quantity > 0) {
            // Check if product belongs to user and has inventory tracking enabled
            const [product] = await tx.select().from(products).where(
              and(eq(products.id, item.productId), eq(products.userId, invoiceData.userId))
            );
            if (product && product.isInventoryTracked) {
              // Prevent negative stock by using GREATEST(0, ...)
              await tx.update(products)
                .set({ 
                  stockQuantity: sql`GREATEST(0, ${products.stockQuantity} - ${item.quantity})` 
                })
                .where(and(eq(products.id, item.productId), eq(products.userId, invoiceData.userId)));
            }
          }
        }
      }
      return invoice;
    });
  }

  async updateInvoiceStatus(id: number, status: string, paidAmount?: string): Promise<Invoice | undefined> {
    const updateData: any = { status };
    if (paidAmount !== undefined) {
      updateData.paidAmount = paidAmount.toString();
    }
    
    const [updated] = await db.update(invoices)
      .set(updateData)
      .where(eq(invoices.id, id))
      .returning();
    
    return updated;
  }

  // Expenses
  async getExpenses(userId: string): Promise<Expense[]> {
    return await db.select().from(expenses)
      .where(eq(expenses.userId, userId))
      .orderBy(desc(expenses.date));
  }

  async createExpense(expense: InsertExpense & { userId: string }): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async deleteExpense(id: number): Promise<void> {
    await db.delete(expenses).where(eq(expenses.id, id));
  }

  // Dashboard
  async getDashboardStats(userId: string): Promise<{
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    invoiceCount: number;
  }> {
    const paidRevenueResult = await db.select({
      total: sql<string>`sum(${invoices.totalAmount})`
    })
    .from(invoices)
    .where(sql`${invoices.userId} = ${userId} AND ${invoices.status} = 'PAID'`);

    const totalRevenue = Number(paidRevenueResult[0]?.total || 0);

    const expensesResult = await db.select({
      total: sql<string>`sum(${expenses.amount})`
    })
    .from(expenses)
    .where(eq(expenses.userId, userId));
    
    const totalExpenses = Number(expensesResult[0]?.total || 0);
    
    const invoiceCountResult = await db.select({
      count: sql<number>`count(*)`
    })
    .from(invoices)
    .where(eq(invoices.userId, userId));

    const invoiceCount = Number(invoiceCountResult[0]?.count || 0);

    return {
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      invoiceCount
    };
  }

  // Reports
  async getTopSellingProducts(userId: string, startDate?: string, endDate?: string): Promise<{
    productId: number | null;
    productName: string;
    totalQuantity: number;
    totalRevenue: number;
  }[]> {
    let dateCondition = sql`${invoices.userId} = ${userId}`;
    
    if (startDate) {
      dateCondition = sql`${dateCondition} AND ${invoices.date} >= ${startDate}`;
    }
    if (endDate) {
      dateCondition = sql`${dateCondition} AND ${invoices.date} <= ${endDate}`;
    }

    const result = await db
      .select({
        productId: invoiceItems.productId,
        productName: sql<string>`COALESCE(${products.name}, ${invoiceItems.description})`,
        totalQuantity: sql<number>`SUM(${invoiceItems.quantity})::int`,
        totalRevenue: sql<number>`SUM(${invoiceItems.quantity} * ${invoiceItems.price})::float`
      })
      .from(invoiceItems)
      .innerJoin(invoices, eq(invoiceItems.invoiceId, invoices.id))
      .leftJoin(products, eq(invoiceItems.productId, products.id))
      .where(dateCondition)
      .groupBy(invoiceItems.productId, products.name, invoiceItems.description)
      .orderBy(sql`SUM(${invoiceItems.quantity}) DESC`);

    return result;
  }
}

export const storage = new DatabaseStorage();
