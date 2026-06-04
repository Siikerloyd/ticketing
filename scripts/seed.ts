/**
 * Seed script to create initial Admin and Technician users.
 * Run with: npm run seed
 *
 * Creates:
 * - admin@example.com / admin123 (ADMIN)
 * - tech@example.com / tech123 (TECHNICIAN)
 */

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

// Load .env.local (same as Next.js) - Node doesn't load it automatically
const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  const env = readFileSync(envPath, "utf-8");
  for (const line of env.split("\n")) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) process.env[key] = value;
    }
  }
}

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/ticketing";

const UserSchema = new mongoose.Schema(
  {
    fullName: String,
    email: { type: String, unique: true },
    passwordHash: String,
    role: { type: String, enum: ["USER", "ADMIN", "TECHNICIAN"] },
    phone: String,
  },
  { timestamps: true }
);

const User = mongoose.model("User", UserSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const adminHash = await bcrypt.hash("admin123", 12);
  const techHash = await bcrypt.hash("tech123", 12);

  await User.findOneAndUpdate(
    { email: "admin@example.com" },
    {
      fullName: "Admin User",
      email: "admin@example.com",
      passwordHash: adminHash,
      role: "ADMIN",
    },
    { upsert: true }
  );
  console.log("Admin user: admin@example.com / admin123");

  await User.findOneAndUpdate(
    { email: "tech@example.com" },
    {
      fullName: "Tech Support",
      email: "tech@example.com",
      passwordHash: techHash,
      role: "TECHNICIAN",
    },
    { upsert: true }
  );
  console.log("Technician user: tech@example.com / tech123");

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
