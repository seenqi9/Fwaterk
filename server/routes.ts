import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, requireAuth } from "./auth";
import { db } from "./db";
import { eq } from "drizzle-orm";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import multer from "multer";

// Normalize Saudi phone numbers to 9665xxxxxxxx format
function normalizeSaudiPhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  if (cleaned.startsWith('00966')) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('05')) {
    cleaned = '966' + cleaned.slice(1);
  } else if (cleaned.startsWith('5') && cleaned.length === 9) {
    cleaned = '966' + cleaned;
  } else if (cleaned.startsWith('+966')) {
    cleaned = cleaned.slice(1);
  }
  return cleaned || null;
}

// Helper to get user ID from session
// For sub-users (those with ownerId), return their owner's ID for data isolation
// This ensures sub-users see the same data as their admin
function getUserId(req: any): string {
  if (req.user && req.user.id) {
    // If user has an ownerId, they are a sub-user and should use owner's data
    if (req.user.ownerId) {
      return req.user.ownerId;
    }
    return req.user.id;
  }
  throw new Error("User not authenticated");
}

// Helper to check if user has admin/users permission
function hasUsersPermission(req: any): boolean {
  if (req.user && req.user.permissions) {
    const permissions = typeof req.user.permissions === 'string' 
      ? JSON.parse(req.user.permissions) 
      : req.user.permissions;
    // Handle both array format and object format
    if (Array.isArray(permissions)) {
      return permissions.includes("users");
    }
    return permissions.users === true;
  }
  return false;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Setup custom username/password authentication
  setupAuth(app);

  // --- Clients ---
  app.get(api.clients.list.path, requireAuth, async (req, res) => {
    const userId = getUserId(req);
    const clients = await storage.getClients(userId);
    res.json(clients);
  });

  app.get(api.clients.get.path, requireAuth, async (req, res) => {
    const client = await storage.getClient(Number(req.params.id));
    if (!client) return res.status(404).json({ message: "Client not found" });
    res.json(client);
  });

  app.post(api.clients.create.path, requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.clients.create.input.parse(req.body);
      const client = await storage.createClient({ ...input, userId, phone: normalizeSaudiPhone(input.phone) });
      res.status(201).json(client);
    } catch (err) {
       if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.clients.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.clients.update.input.parse(req.body);
      if (input.phone) input.phone = normalizeSaudiPhone(input.phone);
      const client = await storage.updateClient(Number(req.params.id), input);
      if (!client) return res.status(404).json({ message: "Client not found" });
      res.json(client);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.clients.delete.path, requireAuth, async (req, res) => {
    await storage.deleteClient(Number(req.params.id));
    res.status(204).end();
  });

  // --- Companies ---
  app.get(api.companies.list.path, requireAuth, async (req, res) => {
    const userId = getUserId(req);
    const companies = await storage.getCompanies(userId);
    res.json(companies);
  });

  app.get(api.companies.get.path, requireAuth, async (req, res) => {
    const company = await storage.getCompany(Number(req.params.id));
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  });

  app.post(api.companies.create.path, requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.companies.create.input.parse(req.body);
      const company = await storage.createCompany({ ...input, userId, phone: normalizeSaudiPhone(input.phone) });
      res.status(201).json(company);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.companies.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.companies.update.input.parse(req.body);
      if (input.phone) input.phone = normalizeSaudiPhone(input.phone);
      const company = await storage.updateCompany(Number(req.params.id), input);
      if (!company) return res.status(404).json({ message: "Company not found" });
      res.json(company);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.companies.delete.path, requireAuth, async (req, res) => {
    await storage.deleteCompany(Number(req.params.id));
    res.status(204).end();
  });

  // --- Products ---
  app.get(api.products.list.path, requireAuth, async (req, res) => {
    const userId = getUserId(req);
    const products = await storage.getProducts(userId);
    res.json(products);
  });

  app.post(api.products.create.path, requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.products.create.input.parse(req.body);
      const product = await storage.createProduct({ ...input, userId });
      res.status(201).json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.products.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.products.update.input.parse(req.body);
      const product = await storage.updateProduct(Number(req.params.id), input);
      if (!product) return res.status(404).json({ message: "Product not found" });
      res.json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.products.delete.path, requireAuth, async (req, res) => {
    await storage.deleteProduct(Number(req.params.id));
    res.status(204).end();
  });

  // --- Invoices ---
  app.get(api.invoices.list.path, requireAuth, async (req, res) => {
    const userId = getUserId(req);
    const { type } = req.query;
    let invoices;
    if (type && typeof type === 'string') {
      invoices = await storage.getInvoicesByType(userId, type);
    } else {
      invoices = await storage.getInvoices(userId);
    }
    res.json(invoices);
  });

  app.get(api.invoices.get.path, requireAuth, async (req, res) => {
    const invoice = await storage.getInvoice(Number(req.params.id));
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.json(invoice);
  });

  // Get next invoice number for a specific type
  app.get("/api/invoices/next-number/:type", requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const invoiceType = req.params.type as "B2C" | "B2B" | "QUOTE";
      const nextNumber = await storage.getNextInvoiceNumber(userId, invoiceType);
      res.json({ invoiceNumber: nextNumber });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.invoices.create.path, requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.invoices.create.input.parse(req.body);
      const { items, ...invoiceData } = input;
      
      const invoiceType = invoiceData.invoiceType || "B2C";
      const serverInvoiceNumber = await storage.getNextInvoiceNumber(userId, invoiceType);
      
      const now = new Date();
      const riyadhTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Riyadh" }));
      const serverDate = riyadhTime.toISOString().split('T')[0];
      const serverTime = riyadhTime.toTimeString().split(' ')[0];
      
      const invoice = await storage.createInvoice(
        { 
          ...invoiceData, 
          userId, 
          invoiceNumber: serverInvoiceNumber,
          date: serverDate,
          invoiceTime: serverTime,
        },
        items
      );
      res.status(201).json(invoice);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.patch(api.invoices.updateStatus.path, requireAuth, async (req, res) => {
    const invoice = await storage.updateInvoiceStatus(Number(req.params.id), req.body.status, req.body.paidAmount);
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.json(invoice);
  });

  // Convert quote to invoice
  app.post("/api/invoices/:id/convert", requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const quoteId = Number(req.params.id);
      const { invoiceType } = req.body as { invoiceType: "B2C" | "B2B" };
      
      // Get the original quote with items
      const quote = await storage.getInvoice(quoteId);
      if (!quote) return res.status(404).json({ message: "Quote not found" });
      if (quote.invoiceType !== "QUOTE") return res.status(400).json({ message: "Only quotes can be converted" });
      
      // Create new invoice based on quote
      const newInvoiceNumber = await storage.getNextInvoiceNumber(userId, invoiceType);
      
      const convNow = new Date();
      const convRiyadh = new Date(convNow.toLocaleString("en-US", { timeZone: "Asia/Riyadh" }));
      const convDate = convRiyadh.toISOString().split('T')[0];
      const convTime = convRiyadh.toTimeString().split(' ')[0];
      
      const invoiceData = {
        userId,
        clientId: quote.clientId,
        companyId: quote.companyId,
        invoiceNumber: newInvoiceNumber,
        date: convDate,
        invoiceTime: convTime,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        invoiceType,
        vatRate: quote.vatRate,
        subtotal: quote.subtotal,
        vatAmount: quote.vatAmount,
        totalAmount: quote.totalAmount,
        sellerName: quote.sellerName,
        sellerVatNumber: quote.sellerVatNumber,
        sellerAddress: quote.sellerAddress,
        buyerName: quote.buyerName,
        buyerVatNumber: quote.buyerVatNumber,
        buyerAddress: quote.buyerAddress,
        notes: quote.notes,
      };
      
      const items = quote.items.map(item => ({
        productId: item.productId,
        description: item.description,
        quantity: item.quantity,
        price: item.price,
      }));
      
      const newInvoice = await storage.createInvoice(invoiceData, items);
      
      // Mark original quote as converted (cancelled)
      await storage.updateInvoiceStatus(quoteId, "CANCELLED");
      
      res.status(201).json(newInvoice);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to convert quote" });
    }
  });

  // --- Expenses ---
  app.get(api.expenses.list.path, requireAuth, async (req, res) => {
    const userId = getUserId(req);
    const expenses = await storage.getExpenses(userId);
    res.json(expenses);
  });

  app.post(api.expenses.create.path, requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const input = api.expenses.create.input.parse(req.body);
      const expense = await storage.createExpense({ ...input, userId });
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.expenses.delete.path, requireAuth, async (req, res) => {
    await storage.deleteExpense(Number(req.params.id));
    res.status(204).end();
  });

  // --- Dashboard ---
  app.get(api.dashboard.stats.path, requireAuth, async (req, res) => {
    const userId = getUserId(req);
    const stats = await storage.getDashboardStats(userId);
    res.json(stats);
  });

  // --- Top Selling Products ---
  app.get("/api/reports/top-selling", requireAuth, async (req, res) => {
    try {
      const userId = getUserId(req);
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      const topSelling = await storage.getTopSellingProducts(userId, startDate, endDate);
      res.json(topSelling);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // --- Users Management (Admin Only) ---
  // Get users under current admin (multi-tenant)
  app.get("/api/users", requireAuth, async (req, res) => {
    try {
      // Check if user has admin permission
      if (!hasUsersPermission(req)) {
        return res.status(403).json({ message: "ليس لديك صلاحية الوصول لهذه الصفحة" });
      }
      const currentUserId = getUserId(req);
      const currentUser = await storage.getUser(currentUserId);
      
      let allUsers: any[];
      
      // Check if current user is the super admin (saad96)
      const isSuperAdmin = currentUser?.username === "saad96" && !currentUser?.ownerId;
      
      if (isSuperAdmin) {
        // Super admin (saad96) sees ALL users
        allUsers = await storage.getUsers();
      } else if (!currentUser?.ownerId) {
        // Independent admin (not saad96) - show only themselves and their employees
        // Also hide saad96 from them
        const ownedUsers = await storage.getUsersByOwner(currentUserId);
        allUsers = currentUser ? [currentUser, ...ownedUsers] : ownedUsers;
      } else {
        // Employee with users permission - show only themselves
        allUsers = currentUser ? [currentUser] : [];
      }
      
      // Remove passwords from response and hide saad96 from non-super admins
      const usersWithoutPasswords = allUsers
        .filter(u => isSuperAdmin || u.username !== "saad96")
        .map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users", requireAuth, async (req, res) => {
    try {
      // Check if user has admin permission
      if (!hasUsersPermission(req)) {
        return res.status(403).json({ message: "ليس لديك صلاحية إنشاء مستخدمين جدد" });
      }

      const currentUserId = getUserId(req);
      const { username, password, firstName, lastName, email, permissions, isAdmin } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "اسم المستخدم وكلمة المرور مطلوبان" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "اسم المستخدم موجود مسبقاً" });
      }

      // Import hashPassword from auth module
      const { hashPassword } = await import("./auth");
      const hashedPassword = await hashPassword(password);
      
      // Only super admin (saad96) can create independent admins
      // Check if current user is the super admin
      const currentUser = await storage.getUser(currentUserId);
      const isSuperAdmin = currentUser?.username === "saad96" && !currentUser?.ownerId;
      
      // If isAdmin is true but user is not super admin, ignore and create as employee
      const shouldBeAdmin = isAdmin && isSuperAdmin;
      
      // If shouldBeAdmin, create independent admin (no ownerId)
      // Otherwise, set ownerId to current user - this links the new user as employee
      // Admins get users permission by default so they can add employees
      const defaultPermissions = shouldBeAdmin ? {
        invoices: true,
        products: true,
        clients: true,
        companies: true,
        expenses: true,
        reports: true,
        settings: true,
        users: true  // Admins can add employees but not independent admins
      } : {
        invoices: true,
        products: true,
        clients: true,
        companies: true,
        expenses: true,
        reports: true,
        settings: false,
        users: false
      };
      
      const user = await storage.createUser({
        username,
        password: hashedPassword,
        firstName: firstName || null,
        lastName: lastName || null,
        email: email || null,
        ownerId: shouldBeAdmin ? null : currentUserId,
        permissions: permissions || defaultPermissions
      });

      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (err) {
      console.error("Create user error:", err);
      res.status(500).json({ message: "حدث خطأ أثناء إنشاء المستخدم" });
    }
  });

  // Toggle user active status (super admin only - saad96)
  app.patch("/api/users/:id/toggle-active", requireAuth, async (req, res) => {
    try {
      const currentUserId = getUserId(req);
      const currentUser = await storage.getUser(currentUserId);
      
      // Only super admin (saad96) can toggle user active status
      const isSuperAdmin = currentUser?.username === "saad96" && !currentUser?.ownerId;
      if (!isSuperAdmin) {
        return res.status(403).json({ message: "ليس لديك صلاحية تفعيل/تعطيل الحسابات" });
      }
      
      const userId = req.params.id;
      
      // Don't allow disabling yourself
      if (userId === currentUserId) {
        return res.status(400).json({ message: "لا يمكنك تعطيل حسابك الخاص" });
      }
      
      const userToToggle = await storage.getUser(userId);
      if (!userToToggle) {
        return res.status(404).json({ message: "المستخدم غير موجود" });
      }
      
      // Toggle the isActive status
      const updatedUser = await storage.updateUser(userId, { 
        isActive: !userToToggle.isActive 
      });
      
      if (updatedUser) {
        const { password: _, ...userWithoutPassword } = updatedUser;
        res.json(userWithoutPassword);
      } else {
        res.status(500).json({ message: "حدث خطأ أثناء تحديث الحساب" });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id", requireAuth, async (req, res) => {
    try {
      // Check if user has admin permission
      if (!hasUsersPermission(req)) {
        return res.status(403).json({ message: "ليس لديك صلاحية حذف المستخدمين" });
      }
      
      const currentUserId = getUserId(req);
      const userId = req.params.id;
      
      // Don't allow deleting yourself
      if (userId === currentUserId) {
        return res.status(400).json({ message: "لا يمكنك حذف حسابك الخاص" });
      }
      
      // Verify the user belongs to this admin
      const userToDelete = await storage.getUser(userId);
      if (!userToDelete || userToDelete.ownerId !== currentUserId) {
        return res.status(403).json({ message: "لا يمكنك حذف هذا المستخدم" });
      }
      
      await storage.deleteUser(userId);
      res.status(204).end();
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const uploadsDir = path.resolve(process.cwd(), 'uploads', 'pdfs');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
  });

  app.post("/api/pdfs/upload", requireAuth, upload.single('pdf'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No PDF file provided" });
      }
      const { docType, docNumber } = req.body;
      if (!docType || !docNumber) {
        return res.status(400).json({ message: "docType and docNumber are required" });
      }
      const userId = getUserId(req);
      const safeNumber = docNumber.replace(/[^a-zA-Z0-9\-_]/g, '');
      const safeType = docType === 'quotation' ? 'quotations' : 'invoices';
      const userDir = path.join(uploadsDir, userId, safeType);
      if (!fs.existsSync(userDir)) {
        fs.mkdirSync(userDir, { recursive: true });
      }

      const existingFiles = fs.readdirSync(userDir).filter(f => f.startsWith(`${safeNumber}_`));
      if (existingFiles.length > 0) {
        const publicUrl = `/public/${safeType}/${existingFiles[0]}`;
        return res.json({ url: publicUrl });
      }

      const token = crypto.randomBytes(8).toString('hex');
      const fileName = `${safeNumber}_${token}.pdf`;
      const filePath = path.join(userDir, fileName);
      fs.writeFileSync(filePath, req.file.buffer);
      const publicUrl = `/public/${safeType}/${fileName}`;
      res.json({ url: publicUrl });
    } catch (err) {
      console.error('PDF upload error:', err);
      res.status(500).json({ message: "Failed to upload PDF" });
    }
  });

  app.get("/public/:type/:filename", (req, res) => {
    const { type, filename } = req.params;
    const safeType = type === 'quotations' ? 'quotations' : 'invoices';
    const safeFilename = filename.replace(/[^a-zA-Z0-9\-_.]/g, '');
    if (!safeFilename.includes('_') || !safeFilename.endsWith('.pdf')) {
      return res.status(404).json({ message: "PDF not found" });
    }
    const userDirs = fs.readdirSync(uploadsDir).filter(d => {
      const typePath = path.join(uploadsDir, d, safeType);
      return fs.existsSync(typePath) && fs.existsSync(path.join(typePath, safeFilename));
    });
    if (userDirs.length === 0) {
      return res.status(404).json({ message: "PDF not found" });
    }
    const filePath = path.join(uploadsDir, userDirs[0], safeType, safeFilename);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
    res.sendFile(filePath);
  });

  app.post("/api/pdfs/check", requireAuth, (req, res) => {
    try {
      const { docType, docNumber } = req.body;
      if (!docType || !docNumber) {
        return res.status(400).json({ exists: false });
      }
      const userId = getUserId(req);
      const safeNumber = docNumber.replace(/[^a-zA-Z0-9\-_]/g, '');
      const safeType = docType === 'quotation' ? 'quotations' : 'invoices';
      const userDir = path.join(uploadsDir, userId, safeType);
      if (!fs.existsSync(userDir)) {
        return res.json({ exists: false });
      }
      const existingFiles = fs.readdirSync(userDir).filter(f => f.startsWith(`${safeNumber}_`));
      if (existingFiles.length > 0) {
        return res.json({ exists: true, url: `/public/${safeType}/${existingFiles[0]}` });
      }
      res.json({ exists: false });
    } catch (err) {
      res.json({ exists: false });
    }
  });

  return httpServer;
}
