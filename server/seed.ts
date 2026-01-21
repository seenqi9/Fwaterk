import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/models/auth";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Create a default user for seeding
  // Replit Auth uses "users" table with UUID.
  // We'll create a dummy user with a known UUID.
  
  const userId = "00000000-0000-0000-0000-000000000000";
  
  let [user] = await db.select().from(users).where(sql`id = ${userId}`);
  
  if (!user) {
    const [newUser] = await db.insert(users).values({
      id: userId,
      email: "demo@example.com",
      firstName: "Demo",
      lastName: "User"
    }).returning();
    user = newUser;
  }
  
  // Check if we have clients
  const existingClients = await storage.getClients(userId);
  if (existingClients.length === 0) {
    console.log("Creating clients...");
    const client1 = await storage.createClient({
      userId,
      name: "Acme Corp",
      email: "contact@acme.com",
      phone: "+966 55 123 4567",
      address: "Riyadh, Saudi Arabia"
    });
    
    const client2 = await storage.createClient({
      userId,
      name: "Tech Solutions Ltd",
      email: "info@techsolutions.sa",
      phone: "+966 50 987 6543",
      address: "Jeddah, Saudi Arabia"
    });

    console.log("Creating products...");
    const prod1 = await storage.createProduct({
      userId,
      name: "Web Development",
      description: "Full stack web development service",
      price: "5000"
    });
    
    const prod2 = await storage.createProduct({
      userId,
      name: "SEO Optimization",
      description: "Monthly SEO service",
      price: "1500"
    });

    const prod3 = await storage.createProduct({
      userId,
      name: "Cloud Hosting",
      description: "Annual cloud hosting plan",
      price: "1200"
    });

    console.log("Creating invoices...");
    // Invoice 1: Paid
    const inv1 = await storage.createInvoice({
      userId,
      clientId: client1.id,
      invoiceNumber: "INV-001",
      date: new Date().toISOString(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: "PAID",
      totalAmount: "6200"
    }, [
      { productId: prod1.id, description: "Web Development Project", quantity: 1, price: "5000" },
      { productId: prod3.id, description: "Hosting", quantity: 1, price: "1200" }
    ]);

    // Invoice 2: Sent
    await storage.createInvoice({
      userId,
      clientId: client2.id,
      invoiceNumber: "INV-002",
      date: new Date().toISOString(),
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      status: "SENT",
      totalAmount: "1500"
    }, [
      { productId: prod2.id, description: "SEO for Q1", quantity: 1, price: "1500" }
    ]);

    console.log("Creating expenses...");
    await storage.createExpense({
      userId,
      description: "Office Rent",
      amount: "2000",
      category: "Rent",
      date: new Date().toISOString()
    });
    
    await storage.createExpense({
      userId,
      description: "Software Licenses",
      amount: "150",
      category: "Software",
      date: new Date().toISOString()
    });

    console.log("Seeding complete!");
  } else {
    console.log("Database already seeded.");
  }
}

seed().catch(console.error);
