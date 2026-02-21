"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.todosRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const requireUser_1 = require("../middleware/requireUser");
const Todo_1 = require("../models/Todo");
const User_1 = require("../models/User");
exports.todosRouter = (0, express_1.Router)();
exports.todosRouter.use(requireUser_1.requireUser);
async function requireUserId(email) {
    const user = await User_1.User.findOne({ email }).lean();
    return user?._id;
}
exports.todosRouter.get("/week", async (req, res) => {
    const userId = await requireUserId(req.user.email);
    if (!userId)
        return res.status(404).json({ message: "User not found" });
    const todos = await Todo_1.Todo.find({ userId }).sort({ dayOfWeek: 1, time: 1 }).lean();
    const grouped = Todo_1.days.reduce((acc, day) => {
        acc[day] = todos.filter((todo) => todo.dayOfWeek === day);
        return acc;
    }, {});
    return res.json({ todos: grouped });
});
exports.todosRouter.post("/", async (req, res) => {
    const schema = zod_1.z.object({
        dayOfWeek: zod_1.z.enum(Todo_1.days),
        title: zod_1.z.string().min(1),
        description: zod_1.z.string().optional().default(""),
        time: zod_1.z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ message: "Invalid payload" });
    const userId = await requireUserId(req.user.email);
    if (!userId)
        return res.status(404).json({ message: "User not found" });
    const todo = await Todo_1.Todo.create({ ...parsed.data, userId });
    return res.status(201).json({ todo });
});
exports.todosRouter.put("/:id", async (req, res) => {
    const schema = zod_1.z.object({
        dayOfWeek: zod_1.z.enum(Todo_1.days).optional(),
        title: zod_1.z.string().min(1).optional(),
        description: zod_1.z.string().optional(),
        time: zod_1.z.string().min(1).optional(),
        isDone: zod_1.z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ message: "Invalid payload" });
    const userId = await requireUserId(req.user.email);
    if (!userId)
        return res.status(404).json({ message: "User not found" });
    const todo = await Todo_1.Todo.findOneAndUpdate({ _id: req.params.id, userId }, { $set: parsed.data }, { new: true });
    if (!todo)
        return res.status(404).json({ message: "Todo not found" });
    return res.json({ todo });
});
exports.todosRouter.delete("/:id", async (req, res) => {
    const userId = await requireUserId(req.user.email);
    if (!userId)
        return res.status(404).json({ message: "User not found" });
    const result = await Todo_1.Todo.findOneAndDelete({ _id: req.params.id, userId });
    if (!result)
        return res.status(404).json({ message: "Todo not found" });
    return res.json({ message: "Todo deleted" });
});
exports.todosRouter.patch("/:id/toggle", async (req, res) => {
    const userId = await requireUserId(req.user.email);
    if (!userId)
        return res.status(404).json({ message: "User not found" });
    const todo = await Todo_1.Todo.findOne({ _id: req.params.id, userId });
    if (!todo)
        return res.status(404).json({ message: "Todo not found" });
    todo.isDone = !todo.isDone;
    await todo.save();
    return res.json({ todo });
});
