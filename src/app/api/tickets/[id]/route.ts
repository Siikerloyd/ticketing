import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Ticket } from "@/models/Ticket";
import { TicketLog } from "@/models/TicketLog";
import { Comment } from "@/models/Comment";
import { Attachment } from "@/models/Attachment";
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

    const ticket = await Ticket.findById(id)
      .populate("createdBy", "fullName email")
      .populate("assignedTo", "fullName email")
      .populate("assignedBy", "fullName email")
      .lean();

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const createdById =
      typeof ticket.createdBy === "object" && ticket.createdBy !== null
        ? (ticket.createdBy as unknown as { _id?: unknown })._id?.toString()
        : String(ticket.createdBy);
    const assignedToId =
      typeof ticket.assignedTo === "object" && ticket.assignedTo !== null
        ? (ticket.assignedTo as unknown as { _id?: unknown })._id?.toString()
        : ticket.assignedTo ? String(ticket.assignedTo) : undefined;

    if (session.role === "USER" && createdById !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (session.role === "TECHNICIAN" && assignedToId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ ticket });
  } catch (err) {
    console.error("Get ticket error:", err);
    return NextResponse.json(
      { error: "Failed to fetch ticket" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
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
    const { status, priority, assignedTo, solution } = body;

    await connectDB();

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const createdById = ticket.createdBy?.toString();
    const assignedToId = ticket.assignedTo?.toString();

    if (session.role === "USER") {
      if (createdById !== session.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (status === "CLOSED" && Object.keys(body).length === 1) {
        const oldStatus = ticket.status;
        ticket.status = "CLOSED";
        await ticket.save();
        await TicketLog.create({
          ticketId: ticket._id,
          action: "STATUS_CHANGED",
          oldValue: oldStatus,
          newValue: "CLOSED",
          changedBy: session.userId,
        });
        const updated = await Ticket.findById(id)
          .populate("createdBy", "fullName email")
          .populate("assignedTo", "fullName email")
          .populate("assignedBy", "fullName email")
          .lean();
        return NextResponse.json({ ticket: updated });
      }
      return NextResponse.json(
        { error: "Users can only close tickets" },
        { status: 403 }
      );
    }

    if (session.role === "TECHNICIAN" && assignedToId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (session.role === "TECHNICIAN") {
      const allowed = ["IN_PROGRESS", "RESOLVED"];
      if (status && !allowed.includes(status)) {
        return NextResponse.json(
          { error: "Technicians can only set IN_PROGRESS or RESOLVED" },
          { status: 403 }
        );
      }
      if (priority || assignedTo) {
        return NextResponse.json(
          { error: "Technicians cannot change priority or assignment" },
          { status: 403 }
        );
      }
      if (status === "RESOLVED" && solution !== undefined) {
        ticket.solution = typeof solution === "string" ? solution : "";
        ticket.resolvedAt = new Date();
      }
    }

    if (session.role === "ADMIN") {
      if (assignedTo !== undefined) {
        await TicketLog.create({
          ticketId: ticket._id,
          action: "ASSIGNED",
          oldValue: ticket.assignedTo?.toString() || "",
          newValue: assignedTo || "",
          changedBy: session.userId,
        });
        ticket.assignedTo = assignedTo || undefined;
        ticket.assignedBy = new mongoose.Types.ObjectId(session.userId);
        ticket.status = assignedTo ? "ASSIGNED" : ticket.status;
      }
      if (priority) {
        await TicketLog.create({
          ticketId: ticket._id,
          action: "PRIORITY_CHANGED",
          oldValue: ticket.priority,
          newValue: priority,
          changedBy: session.userId,
        });
        ticket.priority = priority;
      }
    }

    if (status) {
      await TicketLog.create({
        ticketId: ticket._id,
        action: "STATUS_CHANGED",
        oldValue: ticket.status,
        newValue: status,
        changedBy: session.userId,
      });
      ticket.status = status;
    }

    await ticket.save();
    const updated = await Ticket.findById(id)
      .populate("createdBy", "fullName email")
      .populate("assignedTo", "fullName email")
      .populate("assignedBy", "fullName email")
      .lean();
    return NextResponse.json({ ticket: updated });
  } catch (err) {
    console.error("Update ticket error:", err);
    return NextResponse.json(
      { error: "Failed to update ticket" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const createdById = ticket.createdBy?.toString();
    const assignedToId = ticket.assignedTo?.toString();

    // Permission: Worker = own tickets, Technician = assigned to them, Admin = any
    const canDelete =
      session.role === "ADMIN" ||
      (session.role === "USER" && createdById === session.userId) ||
      (session.role === "TECHNICIAN" && assignedToId === session.userId);

    if (!canDelete) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await Promise.all([
      Comment.deleteMany({ ticketId: id }),
      Attachment.deleteMany({ ticketId: id }),
      TicketLog.deleteMany({ ticketId: id }),
    ]);
    await Ticket.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete ticket error:", err);
    return NextResponse.json(
      { error: "Failed to delete ticket" },
      { status: 500 }
    );
  }
}
