"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const env_1 = require("./config/env");
const todos_1 = require("./routes/todos");
const users_1 = require("./routes/users");
exports.app = (0, express_1.default)();
exports.app.use((0, cors_1.default)({ origin: env_1.env.corsOrigin }));
exports.app.use(express_1.default.json());
exports.app.get("/health", (_req, res) => {
    res.json({ ok: true });
});
exports.app.use("/api/users", users_1.usersRouter);
exports.app.use("/api/todos", todos_1.todosRouter);
