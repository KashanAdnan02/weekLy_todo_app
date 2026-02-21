import { NextFunction, Request, Response } from "express";

const providers = new Set(["credentials", "google", "github"]);

export function requireUser(req: Request, res: Response, next: NextFunction) {
  const email = req.header("x-user-email");
  const provider = req.header("x-user-provider")?.toLowerCase();

  if (!email) {
    return res.status(401).json({ message: "Missing user context" });
  }

  req.user = {
    email: email.toLowerCase(),
    provider: providers.has(provider ?? "") ? (provider as "credentials" | "google" | "github") : undefined,
  };

  next();
}
