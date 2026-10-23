import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Ticket } from "@/models/Ticket";
import { Comment } from "@/models/Comment";
import { getSession } from "@/lib/auth";
import mongoose from "mongoose";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid ticket ID" }, { status: 400 });
    }

    await connectDB();

    const ticket = await Ticket.findById(id).lean();
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const createdById =
      typeof ticket.createdBy === "object"
        ? (ticket.createdBy as unknown as { _id?: unknown })._id?.toString()
        : String(ticket.createdBy);
    const assignedToId =
      ticket.assignedTo && typeof ticket.assignedTo === "object"
        ? (ticket.assignedTo as unknown as { _id?: unknown })._id?.toString()
        : ticket.assignedTo ? String(ticket.assignedTo) : undefined;

    if (session.role === "USER" && createdById !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (session.role === "TECHNICIAN" && assignedToId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const allComments = await Comment.find({ ticketId: id })
      .populate("userId", "fullName email role")
      .sort({ createdAt: 1 })
      .lean();

    // Filter: show ONLY comments sent TO current user's role (private/directed messages)
    // USER role = "Worker" in sendTo
    const myRecipientLabel = session.role === "USER" ? "WORKER" : session.role;

    const comments = allComments.filter((c) => {
      if (!c.sendTo) return false; // no sendTo = private, show to no one (or legacy: skip)
      return c.sendTo === myRecipientLabel;
    });

    return NextResponse.json({ comments });
  } catch (err) {
    console.error("Get comments error:", err);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid ticket ID" }, { status: 400 });
    }

    const body = await request.json();
    const { message, sendTo } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const allowedByRole: Record<string, string[]> = {
      USER: ["TECHNICIAN", "ADMIN"],
      TECHNICIAN: ["WORKER", "ADMIN"],
      ADMIN: ["WORKER", "TECHNICIAN"],
    };
    const allowed = allowedByRole[session.role] || [];
    const commentSendTo =
      sendTo && allowed.includes(sendTo) ? sendTo : allowed[0] || undefined;

    await connectDB();

    const ticket = await Ticket.findById(id).lean();
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const createdById =
      typeof ticket.createdBy === "object"
        ? (ticket.createdBy as unknown as { _id?: unknown })._id?.toString()
        : String(ticket.createdBy);
    const assignedToId =
      ticket.assignedTo && typeof ticket.assignedTo === "object"
        ? (ticket.assignedTo as unknown as { _id?: unknown })._id?.toString()
        : ticket.assignedTo ? String(ticket.assignedTo) : undefined;

    if (session.role === "USER" && createdById !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (session.role === "TECHNICIAN" && assignedToId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const comment = await Comment.create({
      ticketId: id,
      userId: session.userId,
      message: message.trim(),
      sendTo: commentSendTo || undefined,
    });

    const populated = await Comment.findById(comment._id)
      .populate("userId", "fullName email role")
      .lean();

    return NextResponse.json({ comment: populated });
  } catch (err) {
    console.error("Create comment error:", err);
    return NextResponse.json(
      { error: "Failed to add comment" },
      { status: 500 }
    );
  }
}
