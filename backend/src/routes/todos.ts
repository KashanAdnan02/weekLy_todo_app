import { Router } from "express";
import { z } from "zod";
import { requireUser } from "../middleware/requireUser";
import { days, Todo } from "../models/Todo";
import { User } from "../models/User";

export const todosRouter = Router();
todosRouter.use(requireUser);

async function requireUserId(email: string) {
  const user = await User.findOne({ email }).lean();
  return user?._id;
}

todosRouter.get("/week", async (req, res) => {
  const userId = await requireUserId(req.user!.email);
  if (!userId) return res.status(404).json({ message: "User not found" });

  const todos = await Todo.find({ userId }).sort({ dayOfWeek: 1, time: 1 }).lean();
  const grouped = days.reduce<Record<string, typeof todos>>((acc, day) => {
    acc[day] = todos.filter((todo) => todo.dayOfWeek === day);
    return acc;
  }, {});

  return res.json({ todos: grouped });
});

todosRouter.post("/", async (req, res) => {
  const schema = z.object({
    dayOfWeek: z.enum(days),
    title: z.string().min(1),
    description: z.string().optional().default(""),
    time: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload" });

  const userId = await requireUserId(req.user!.email);
  if (!userId) return res.status(404).json({ message: "User not found" });

  const todo = await Todo.create({ ...parsed.data, userId });
  return res.status(201).json({ todo });
});

todosRouter.put("/:id", async (req, res) => {
  const schema = z.object({
    dayOfWeek: z.enum(days).optional(),
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    time: z.string().min(1).optional(),
    isDone: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload" });

  const userId = await requireUserId(req.user!.email);
  if (!userId) return res.status(404).json({ message: "User not found" });

  const todo = await Todo.findOneAndUpdate({ _id: req.params.id, userId }, { $set: parsed.data }, { new: true });
  if (!todo) return res.status(404).json({ message: "Todo not found" });

  return res.json({ todo });
});

todosRouter.delete("/:id", async (req, res) => {
  const userId = await requireUserId(req.user!.email);
  if (!userId) return res.status(404).json({ message: "User not found" });

  const result = await Todo.findOneAndDelete({ _id: req.params.id, userId });
  if (!result) return res.status(404).json({ message: "Todo not found" });

  return res.json({ message: "Todo deleted" });
});

todosRouter.patch("/:id/toggle", async (req, res) => {
  const userId = await requireUserId(req.user!.email);
  if (!userId) return res.status(404).json({ message: "User not found" });

  const todo = await Todo.findOne({ _id: req.params.id, userId });
  if (!todo) return res.status(404).json({ message: "Todo not found" });
  todo.isDone = !todo.isDone;
  await todo.save();

  return res.json({ todo });
});
