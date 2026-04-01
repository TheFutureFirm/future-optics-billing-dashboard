import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

import { loadEnvConfig } from "@next/env";
const projectDir = process.cwd();
loadEnvConfig(projectDir);

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || "future_billing";

async function seed() {
  if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI not set. Add it to .env.local");
    process.exit(1);
  }

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(MONGODB_DB);
    const users = db.collection("users");

    const existing = await users.findOne({ username: "admin" });
    if (existing?.role === "superadmin") {
      console.log("✅ Super admin user already exists. Skipping seed.");
      return;
    }

    const passwordHash = await bcrypt.hash("developer123", 10);
    const now = new Date().toISOString();

    if (existing) {
      await users.updateOne(
        { username: "admin" },
        {
          $set: {
            role: "superadmin",
            password: passwordHash,
            fullName: "Super Admin",
            email: "admin@futurebilling.app",
            onboardingCompleted: true,
            updatedAt: now,
          },
        }
      );
      console.log("✅ Existing 'admin' user upgraded to superadmin.");
    } else {
      await users.insertOne({
        username: "admin",
        email: "admin@futurebilling.app",
        password: passwordHash,
        fullName: "Super Admin",
        role: "superadmin",
        onboardingCompleted: true,
        createdAt: now,
        updatedAt: now,
      });
      console.log("✅ Super admin user created: admin / developer123");
    }

    // Seed default permissions
    const permissions = db.collection("permissions");
    const defaultPerms = [
      "copy invoice", "manage user", "create user", "edit user", "delete user",
      "create language", "manage role", "create role", "edit role",
      "manage company", "create company", "edit company", "delete company",
      "manage plan", "create plan", "edit plan", "delete plan",
      "view orders", "manage orders",
    ];

    for (const name of defaultPerms) {
      await permissions.updateOne(
        { name },
        { $setOnInsert: { name, createdAt: now } },
        { upsert: true }
      );
    }
    console.log(`✅ Seeded ${defaultPerms.length} default permissions.`);

  } finally {
    await client.close();
  }
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
