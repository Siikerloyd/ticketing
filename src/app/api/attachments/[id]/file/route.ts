import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Ticket } from "@/models/Ticket";
import { Attachment } from "@/models/Attachment";
import { getSession } from "@/lib/auth";
import mongoose from "mongoose";
import { readFile } from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid attachment ID" }, { status: 400 });

    await connectDB();

    const attachment = await Attachment.findById(id).lean();
    if (!attachment)
      return NextResponse.json({ error: "Attachment not found" }, { status: 404 });

    const ticket = await Ticket.findById(attachment.ticketId).lean();
    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

    const createdById =
      typeof ticket.createdBy === "object"
        ? (ticket.createdBy as unknown as { _id?: unknown })._id?.toString()
        : String(ticket.createdBy);
    const assignedToId =
      ticket.assignedTo && typeof ticket.assignedTo === "object"
        ? (ticket.assignedTo as unknown as { _id?: unknown })._id?.toString()
        : ticket.assignedTo ? String(ticket.assignedTo) : undefined;

    const allowed =
      session.role === "ADMIN" ||
      (session.role === "USER" && createdById === session.userId) ||
      (session.role === "TECHNICIAN" && assignedToId === session.userId);

    if (!allowed)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const filePath = path.join(UPLOAD_DIR, attachment.fileUrl);
    const buffer = await readFile(filePath);

    const ext = path.extname(attachment.fileName).toLowerCase();
    const mimeTypes: Record<string, string> = {
      ".pdf": "application/pdf",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".txt": "text/plain",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    const contentType = mimeTypes[ext] || "application/octet-stream";

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${attachment.fileName}"`,
      },
    });
  } catch (err) {
    console.error("Serve file error:", err);
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
