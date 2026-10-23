/**
 * Sample tickets seeder script
 * Run with: npm run seed:tickets
 */

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import dns from "dns";

try {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
} catch {
  // Ignore
}

// Load .env.local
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
import { User } from "../src/models/User";
import { Ticket } from "../src/models/Ticket";
import { Comment } from "../src/models/Comment";
import { TicketLog } from "../src/models/TicketLog";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/ticketing";

async function seedTickets() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  // 1. Ensure worker user exists
  let worker = await User.findOne({ email: "worker@example.com" });
  if (!worker) {
    worker = await User.create({
      fullName: "Alex Rivera",
      email: "worker@example.com",
      passwordHash: "worker123",
      role: "USER",
      phone: "+1 555-0199",
    });
    console.log("Created Worker: worker@example.com / worker123");
  }

  // 2. Fetch admin and tech
  const admin = await User.findOne({ role: "ADMIN" });
  let tech = await User.findOne({ role: "TECHNICIAN" });

  if (!tech) {
    const techHash = await bcrypt.hash("tech123", 12);
    tech = await User.create({
      fullName: "Marcus Chen",
      email: "tech@example.com",
      passwordHash: techHash,
      role: "TECHNICIAN",
      phone: "+1 234 567 8900",
      skills: "Network, Hardware, VPN, Linux, Security",
    });
    console.log("Created Tech: tech@example.com / tech123");
  } else if (!tech.skills) {
    tech.skills = "Network, Hardware, VPN, Linux, Security";
    await tech.save();
  }

  // 3. Clear previous mock tickets if any
  await Ticket.deleteMany({ createdBy: worker._id });
  console.log("Cleaned up previous sample tickets...");

  // 4. Sample tickets dataset
  const sampleTickets = [
    {
      title: "VPN connection dropping intermittently during video calls",
      description: "Whenever I join Zoom or Google Meet while connected to the company OpenVPN gateway (gateway-eu-west.internal), the tunnel drops every 10 to 15 minutes with TLS handshake timeouts.",
      category: "Network",
      priority: "HIGH" as const,
      status: "IN_PROGRESS" as const,
      createdBy: worker._id,
      assignedTo: tech?._id,
      assignedBy: admin?._id,
      comments: [
        {
          userId: worker._id,
          message: "Happens on both Wi-Fi and direct Ethernet connection. Error log shows: 'TLS Error: TLS key negotiation failed to occur within 60 seconds'.",
          sendTo: "TECHNICIAN" as const,
        },
        {
          userId: tech?._id || worker._id,
          message: "Checking the gateway routing table. We pushed a MTU update yesterday that might have fragmented packets.",
          sendTo: "WORKER" as const,
        },
      ],
      logs: [
        {
          action: "STATUS_CHANGE",
          oldValue: "OPEN",
          newValue: "ASSIGNED",
          changedBy: admin?._id || worker._id,
        },
        {
          action: "STATUS_CHANGE",
          oldValue: "ASSIGNED",
          newValue: "IN_PROGRESS",
          changedBy: tech?._id || worker._id,
        },
      ],
    },
    {
      title: "External 4K Monitor flickering via Thunderbolt Dock",
      description: "My Dell 32-inch 4K monitor turns black for 2 seconds every few minutes when connected through the CalDigit TS4 dock on macOS Sonoma 14.4.",
      category: "Hardware",
      priority: "MEDIUM" as const,
      status: "ASSIGNED" as const,
      createdBy: worker._id,
      assignedTo: tech?._id,
      assignedBy: admin?._id,
      comments: [
        {
          userId: worker._id,
          message: "I swapped the DisplayPort cable already, problem still persists.",
          sendTo: "TECHNICIAN" as const,
        },
      ],
      logs: [
        {
          action: "STATUS_CHANGE",
          oldValue: "OPEN",
          newValue: "ASSIGNED",
          changedBy: admin?._id || worker._id,
        },
      ],
    },
    {
      title: "Cannot access staging PostgreSQL database from office IP",
      description: "Receiving 'FATAL: no pg_hba.conf entry for host 198.51.100.45' when trying to run database migrations against staging-db.cluster.",
      category: "Software",
      priority: "HIGH" as const,
      status: "OPEN" as const,
      createdBy: worker._id,
      comments: [],
      logs: [],
    },
    {
      title: "Docker Desktop license renewal & proxy configuration",
      description: "Need Docker Desktop Business license assigned to alex.rivera@company.com and proxy environment variables configured for npm registry.",
      category: "Software",
      priority: "MEDIUM" as const,
      status: "RESOLVED" as const,
      solution: "Assigned license seat from admin portal and populated ~/.docker/config.json with the internal HTTPS corporate proxy URL.",
      resolvedAt: new Date(Date.now() - 3600000 * 4),
      createdBy: worker._id,
      assignedTo: tech?._id,
      assignedBy: admin?._id,
      comments: [
        {
          userId: tech?._id || worker._id,
          message: "License assigned and tested from terminal. Pulling images now functions properly.",
          sendTo: "WORKER" as const,
        },
      ],
      logs: [
        {
          action: "STATUS_CHANGE",
          oldValue: "IN_PROGRESS",
          newValue: "RESOLVED",
          changedBy: tech?._id || worker._id,
        },
      ],
    },
    {
      title: "Reset Multi-Factor Authentication (YubiKey / Authenticator)",
      description: "Replaced my mobile device and need the Okta/Google Authenticator QR code regenerated for single sign-on access.",
      category: "Account",
      priority: "LOW" as const,
      status: "CLOSED" as const,
      solution: "Identity verified via manager call. Reset MFA token seeds and enrolled new hardware key.",
      resolvedAt: new Date(Date.now() - 86400000 * 2),
      createdBy: worker._id,
      assignedTo: tech?._id,
      assignedBy: admin?._id,
      comments: [],
      logs: [],
    },
    {
      title: "Network printer on 3rd floor (HP LaserJet) showing 'Paper Jam' error",
      description: "Printer HP-3F-EAST is offline and flashing an error code 13.05.00 even though the paper tray is completely clear.",
      category: "Hardware",
      priority: "LOW" as const,
      status: "OPEN" as const,
      createdBy: worker._id,
      comments: [],
      logs: [],
    },
  ];

  for (const item of sampleTickets) {
    const { comments, logs, ...ticketData } = item;
    const ticket = await Ticket.create(ticketData);

    if (comments && comments.length > 0) {
      for (const c of comments) {
        await Comment.create({
          ticketId: ticket._id,
          userId: c.userId,
          message: c.message,
          sendTo: c.sendTo,
        });
      }
    }

    if (logs && logs.length > 0) {
      for (const l of logs) {
        await TicketLog.create({
          ticketId: ticket._id,
          action: l.action,
          oldValue: l.oldValue,
          newValue: l.newValue,
          changedBy: l.changedBy,
        });
      }
    }

    console.log(`Created ticket: [${ticket.status}] ${ticket.title}`);
  }

  console.log("\nSample tickets created successfully!");
  console.log("\nYou can now log in as:");
  console.log("  - Worker:     worker@example.com / worker123");
  console.log("  - Admin:      admin@example.com / admin123");
  console.log("  - Technician: tech@example.com / tech123\n");

  process.exit(0);
}

seedTickets().catch((err) => {
  console.error("Error creating tickets:", err);
  process.exit(1);
});

