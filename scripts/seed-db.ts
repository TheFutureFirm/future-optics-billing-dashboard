import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

// Load from .env.local manually since we are running a script outside Next.js
import fs from "fs";
import path from "path";
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, "utf-8");
  envConfig.split(/[\r\n]+/).forEach(line => {
    line = line.trim();
    if (line && !line.startsWith("#")) {
      const [key, ...rest] = line.split("=");
      const value = rest.join("=").trim();
      if (key && value) {
        process.env[key.trim()] = value.replace(/^["']|["']$/g, "").trim();
      }
    }
  });
}

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || "future_billing";

if (!MONGODB_URI) {
  console.error("Please define MONGODB_URI in .env.local");
  process.exit(1);
}

async function seed() {
  const client = new MongoClient(MONGODB_URI!, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    tls: true,
    tlsInsecure: true,
    retryWrites: true,
    minPoolSize: 1,
    maxPoolSize: 1,
  });
  try {
    console.log("Connecting to MongoDB...");
    console.log("Using database:", MONGODB_DB);
    await client.connect();
    console.log("Connected to MongoDB successfully!");
    const db = client.db(MONGODB_DB);
    const users = db.collection("users");

    // Delete all existing users
    console.log("Deleting all existing users...");
    const deleteResult = await users.deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} user(s).`);

    const hashedPassword = await bcrypt.hash("admin123", 10);
    
    await users.insertOne({
      username: "developer",
      email: "thefutureoptics@gmail.com",
      password: hashedPassword,
      role: "admin",
      fullName: "Admin User",
      createdAt: new Date(),
    });

    console.log("Successfully seeded admin user 'developer' with password 'admin123'.");
  } catch (err) {
    console.error("Error seeding DB:", err);
  } finally {
    await client.close();
  }
}

seed();
