import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Ticket } from "@/models/Ticket";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    const checkAdmin = await requireRole(["ADMIN"]);
    const session = await checkAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const [open, assigned, inProgress, resolved, closed] = await Promise.all([
      Ticket.countDocuments({ status: "OPEN" }),
      Ticket.countDocuments({ status: "ASSIGNED" }),
      Ticket.countDocuments({ status: "IN_PROGRESS" }),
      Ticket.countDocuments({ status: "RESOLVED" }),
      Ticket.countDocuments({ status: "CLOSED" }),
    ]);

    return NextResponse.json({
      stats: {
        open,
        assigned,
        inProgress,
        resolved,
        closed,
        total: open + assigned + inProgress + resolved + closed,
      },
    });
  } catch (err) {
    console.error("Stats error:", err);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
