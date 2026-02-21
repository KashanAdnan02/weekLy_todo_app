import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { todosRouter } from "./routes/todos";
import { usersRouter } from "./routes/users";

export const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/users", usersRouter);
app.use("/api/todos", todosRouter);
