import mongoose, { Schema, Document, Model } from "mongoose";

export interface IComment extends Document {
  _id: mongoose.Types.ObjectId;
  ticketId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  message: string;
  sendTo?: "WORKER" | "TECHNICIAN" | "ADMIN";
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: { type: String, required: true },
    sendTo: {
      type: String,
      enum: ["WORKER", "TECHNICIAN", "ADMIN"],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Comment: Model<IComment> =
  mongoose.models.Comment ||
  mongoose.model<IComment>("Comment", CommentSchema);
