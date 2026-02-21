import mongoose, { InferSchemaType, Model } from "mongoose";

const days = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const todoSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dayOfWeek: { type: String, enum: days, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    time: { type: String, required: true },
    isDone: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type TodoDocument = InferSchemaType<typeof todoSchema>;

export const Todo: Model<TodoDocument> =
  mongoose.models.Todo || mongoose.model<TodoDocument>("Todo", todoSchema);

export { days };
