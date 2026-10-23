import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Ticket } from "@/models/Ticket";
import { Attachment } from "@/models/Attachment";
import { getSession } from "@/lib/auth";
import mongoose from "mongoose";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

async function canAccessTicket(
  ticketId: string,
  session: { userId: string; role: string }
): Promise<boolean> {
  const ticket = await Ticket.findById(ticketId).lean();
  if (!ticket) return false;
  const createdById =
    typeof ticket.createdBy === "object"
      ? (ticket.createdBy as unknown as { _id?: unknown })._id?.toString()
      : String(ticket.createdBy);
  const assignedToId =
    ticket.assignedTo && typeof ticket.assignedTo === "object"
      ? (ticket.assignedTo as unknown as { _id?: unknown })._id?.toString()
      : ticket.assignedTo ? String(ticket.assignedTo) : undefined;
  if (session.role === "ADMIN") return true;
  if (session.role === "USER" && createdById === session.userId) return true;
  if (session.role === "TECHNICIAN" && assignedToId === session.userId)
    return true;
  return false;
}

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
      return NextResponse.json({ error: "Invalid ticket ID" }, { status: 400 });

    await connectDB();

    const allowed = await canAccessTicket(id, session);
    if (!allowed)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const attachments = await Attachment.find({ ticketId: id })
      .populate("uploadedBy", "fullName")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ attachments });
  } catch (err) {
    console.error("Get attachments error:", err);
    return NextResponse.json(
      { error: "Failed to fetch attachments" },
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
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid ticket ID" }, { status: 400 });

    await connectDB();

    const allowed = await canAccessTicket(id, session);
    if (!allowed)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file || !(file instanceof File) || file.size === 0)
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize)
      return NextResponse.json(
        { error: "File too large (max 5MB)" },
        { status: 400 }
      );

    const ext = path.extname(file.name) || "";
    const safeName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50);
    const fileName = `${randomUUID()}-${safeName}${ext}`;
    const dir = path.join(UPLOAD_DIR, id);
    await mkdir(dir, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filePath = path.join(dir, fileName);
    await writeFile(filePath, buffer);

    const attachment = await Attachment.create({
      ticketId: id,
      uploadedBy: session.userId,
      fileName: file.name,
      fileUrl: `${id}/${fileName}`,
    });

    const populated = await Attachment.findById(attachment._id)
      .populate("uploadedBy", "fullName")
      .lean();

    return NextResponse.json({ attachment: populated });
  } catch (err) {
    console.error("Upload attachment error:", err);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
