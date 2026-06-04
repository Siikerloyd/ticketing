import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Ticket } from "@/models/Ticket";
import { TicketLog } from "@/models/TicketLog";
import { getSession, requireRole } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    let query: Record<string, unknown> = {};

    if (session.role === "USER") {
      query = { createdBy: session.userId };
    } else if (session.role === "TECHNICIAN") {
      query = { assignedTo: session.userId };
    }
    // ADMIN sees all - no filter

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const tickets = await Ticket.find(query)
      .populate("createdBy", "fullName email")
      .populate("assignedTo", "fullName email")
      .populate("assignedBy", "fullName email")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ tickets });
  } catch (err) {
    console.error("Get tickets error:", err);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const checkUser = await requireRole(["USER"]);
    const session = await checkUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, category, priority } = body;

    if (!title || !description || !category) {
      return NextResponse.json(
        { error: "Title, description and category are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority: priority || "MEDIUM",
      status: "OPEN",
      createdBy: session.userId,
    });

    await TicketLog.create({
      ticketId: ticket._id,
      action: "CREATED",
      newValue: "OPEN",
      changedBy: session.userId,
    });

    const populated = await Ticket.findById(ticket._id)
      .populate("createdBy", "fullName email")
      .lean();

    return NextResponse.json({ ticket: populated });
  } catch (err) {
    console.error("Create ticket error:", err);
    return NextResponse.json(
      { error: "Failed to create ticket" },
      { status: 500 }
    );
  }
}
