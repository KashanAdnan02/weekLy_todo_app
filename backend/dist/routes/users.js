"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const express_1 = require("express");
const zod_1 = require("zod");
const requireUser_1 = require("../middleware/requireUser");
const User_1 = require("../models/User");
exports.usersRouter = (0, express_1.Router)();
const upsertSchema = zod_1.z.object({
    username: zod_1.z.string().min(2),
    age: zod_1.z.number().int().positive(),
    provider: zod_1.z.enum(["credentials", "google", "github"]).optional(),
    password: zod_1.z.string().min(6).optional(),
});
exports.usersRouter.post("/upsert-profile", requireUser_1.requireUser, async (req, res) => {
    const parsed = upsertSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid payload", errors: parsed.error.flatten() });
    }
    const { username, age, provider, password } = parsed.data;
    const passwordHash = password ? await bcryptjs_1.default.hash(password, 10) : undefined;
    const update = {
        username,
        age,
        provider: provider ?? req.user?.provider ?? "credentials",
    };
    if (passwordHash)
        update.passwordHash = passwordHash;
    const user = await User_1.User.findOneAndUpdate({ email: req.user.email }, { $set: update, $setOnInsert: { email: req.user.email } }, { upsert: true, new: true }).lean();
    return res.json({ user });
});
exports.usersRouter.post("/credentials-login", async (req, res) => {
    const schema = zod_1.z.object({ email: zod_1.z.string().email(), password: zod_1.z.string().min(6) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: "Invalid payload" });
    }
    const user = await User_1.User.findOne({ email: parsed.data.email.toLowerCase() });
    if (!user?.passwordHash) {
        return res.status(401).json({ message: "Invalid email or password" });
    }
    const isValid = await bcryptjs_1.default.compare(parsed.data.password, user.passwordHash);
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
exports.usersRouter.get("/me", requireUser_1.requireUser, async (req, res) => {
    const user = await User_1.User.findOne({ email: req.user.email }).select("-passwordHash").lean();
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }
    return res.json({ user });
});
