import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { requireUser } from "../middleware/requireUser";
import { User } from "../models/User";

export const usersRouter = Router();

const upsertSchema = z.object({
  username: z.string().min(2),
  age: z.number().int().positive(),
  provider: z.enum(["credentials", "google", "github"]).optional(),
  password: z.string().min(6).optional(),
});

usersRouter.post("/upsert-profile", requireUser, async (req, res) => {
  const parsed = upsertSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten() });
  }

  const { username, age, provider, password } = parsed.data;
  const passwordHash = password ? await bcrypt.hash(password, 10) : undefined;

  const update: Record<string, unknown> = {
    username,
    age,
    provider: provider ?? req.user?.provider ?? "credentials",
  };
  if (passwordHash) update.passwordHash = passwordHash;

  const user = await User.findOneAndUpdate(
    { email: req.user!.email },
    { $set: update, $setOnInsert: { email: req.user!.email } },
    { upsert: true, new: true },
  ).lean();

  return res.json({ user });
});

usersRouter.post("/credentials-login", async (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid payload" });
  }

  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (!user?.passwordHash) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  return res.json({
    user: {
      email: user.email,
      username: user.username,
      age: user.age,
      provider: user.provider,
    },
  });
});

usersRouter.get("/me", requireUser, async (req, res) => {
  const user = await User.findOne({ email: req.user!.email }).select("-passwordHash").lean();
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.json({ user });
});
