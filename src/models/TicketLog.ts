import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITicketLog extends Document {
  _id: mongoose.Types.ObjectId;
  ticketId: mongoose.Types.ObjectId;
  action: string;
  oldValue: string;
  newValue: string;
  changedBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const TicketLogSchema = new Schema<ITicketLog>(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    action: { type: String, required: true },
    oldValue: { type: String },
    newValue: { type: String },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const TicketLog: Model<ITicketLog> =
  mongoose.models.TicketLog ||
  mongoose.model<ITicketLog>("TicketLog", TicketLogSchema);
