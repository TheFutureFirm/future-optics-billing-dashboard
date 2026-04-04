import { MongoClient } from "mongodb";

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

interface Coupon {
  id: string;
  code: string;
  name: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  appliesTo: string[];
  status: "active" | "scheduled" | "expired" | "archived";
  redemptions: number;
  maxRedemptions: number;
  startDate: string;
  endDate: string;
  stackable: boolean;
  firstOrderOnly: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CouponRedemption {
  id: string;
  code: string;
  companyName: string;
  orderId: string;
  planName: string;
  discountAmount: number;
  redeemedAt: string;
  createdAt: Date;
}

const mockCoupons: Coupon[] = [
  {
    id: "coupon-001",
    code: "LAUNCH15",
    name: "Launch Special",
    description: "15 percent discount for first-time platforms launching on the network.",
    type: "percent",
    value: 15,
    appliesTo: ["Starter", "Standard"],
    status: "active",
    redemptions: 3,
    maxRedemptions: 50,
    startDate: "2026-01-15",
    endDate: "2026-06-30",
    stackable: false,
    firstOrderOnly: true,
    createdAt: new Date("2026-01-15"),
    updatedAt: new Date("2026-01-15"),
  },
  {
    id: "coupon-002",
    code: "ANNUAL10",
    name: "Annual Saver",
    description: "Reward annual commitments with a 10 percent discount.",
    type: "percent",
    value: 10,
    appliesTo: ["Annual unlimited"],
    status: "active",
    redemptions: 9,
    maxRedemptions: 20,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    stackable: false,
    firstOrderOnly: false,
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  },
  {
    id: "coupon-003",
    code: "GOLDPLAN",
    name: "Gold Plan Premium",
    description: "KES 1500 flat discount on Gold plan upgrades.",
    type: "fixed",
    value: 1500,
    appliesTo: ["Gold"],
    status: "scheduled",
    redemptions: 0,
    maxRedemptions: 100,
    startDate: "2026-04-01",
    endDate: "2026-04-30",
    stackable: false,
    firstOrderOnly: false,
    createdAt: new Date("2026-03-15"),
    updatedAt: new Date("2026-03-15"),
  },
  {
    id: "coupon-004",
    code: "FOUNDERS",
    name: "Founders Circle",
    description: "Legacy partner incentive that is no longer active.",
    type: "fixed",
    value: 1000,
    appliesTo: ["Pro", "Gold"],
    status: "expired",
    redemptions: 12,
    maxRedemptions: 12,
    startDate: "2025-11-01",
    endDate: "2026-02-01",
    stackable: true,
    firstOrderOnly: true,
    createdAt: new Date("2025-11-01"),
    updatedAt: new Date("2026-02-01"),
  },
];

const mockRedemptions: CouponRedemption[] = [
  {
    id: "redeem-001",
    code: "LAUNCH15",
    companyName: "Apex Wave",
    orderId: "RN02388122",
    planName: "Pro",
    discountAmount: 585,
    redeemedAt: "01 Apr 2026, 09:42",
    createdAt: new Date("2026-04-01T09:42:00Z"),
  },
  {
    id: "redeem-002",
    code: "ANNUAL10",
    companyName: "FutureNet",
    orderId: "RN01944028",
    planName: "Annual unlimited",
    discountAmount: 10000,
    redeemedAt: "29 Mar 2026, 14:10",
    createdAt: new Date("2026-03-29T14:10:00Z"),
  },
  {
    id: "redeem-003",
    code: "FOUNDERS",
    companyName: "White Spot Connect",
    orderId: "RN01011230",
    planName: "Gold",
    discountAmount: 1000,
    redeemedAt: "28 Jan 2026, 10:08",
    createdAt: new Date("2026-01-28T10:08:00Z"),
  },
];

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
    console.log("Connected to MongoDB successfully!\n");

    const db = client.db(MONGODB_DB);

    // Seed coupons
    console.log("Seeding coupons collection...");
    const couponsCollection = db.collection<Coupon>("coupons");
    
    // Drop existing coupons
    try {
      await couponsCollection.deleteMany({});
      console.log("Cleared existing coupons");
    } catch {
      console.log("Coupons collection does not exist yet");
    }

    const couponResult = await couponsCollection.insertMany(mockCoupons);
    console.log(`✓ Inserted ${couponResult.insertedCount} coupons`);

    // Seed coupon redemptions
    console.log("\nSeeding coupon_redemptions collection...");
    const redemptionsCollection = db.collection<CouponRedemption>("coupon_redemptions");
    
    // Drop existing redemptions
    try {
      await redemptionsCollection.deleteMany({});
      console.log("Cleared existing redemptions");
    } catch {
      console.log("Coupon redemptions collection does not exist yet");
    }

    const redemptionResult = await redemptionsCollection.insertMany(mockRedemptions);
    console.log(`✓ Inserted ${redemptionResult.insertedCount} coupon redemptions`);

    console.log("\n✓ Database seeding completed successfully!");

    // Display summary
    console.log("\nSummary:");
    console.log(`- Coupons: ${mockCoupons.length}`);
    console.log(`- Redemptions: ${mockRedemptions.length}`);
    console.log("\nCoupons status breakdown:");
    const statusCounts = mockCoupons.reduce(
      (acc, coupon) => {
        acc[coupon.status] = (acc[coupon.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  - ${status}: ${count}`);
    });
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  } finally {
    await client.close();
    console.log("\nDisconnected from MongoDB");
  }
}

seed();
